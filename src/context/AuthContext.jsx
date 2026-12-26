import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../services/api";
import { clearCatalog, clearShopData, unsyncedCount } from "../db";
import { useToast } from "./ToastContext";
import { extractErrorMessage } from "../services/errorHandling";
import { syncOutbox } from "../sync";
import { refreshCatalogFromServer } from "../services/salesApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { showToast } = useToast();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("retail_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [logoutPrompt, setLogoutPrompt] = useState(null);
  const logoutCancelRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      try {
        const response = await api.get("/auth/me");
        if (!cancelled) {
          setUser(response.data);
        }
      } catch (error) {
        // Keep non-sensitive identity metadata only when the API is unreachable.
        if (error.response?.status === 401) {
          localStorage.removeItem("retail_user");
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrateSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function refreshCatalog() {
      refreshCatalogFromServer().catch((err) => {
        console.error("Failed to refresh the product catalog.", err);
      });
    }

    refreshCatalog();
    window.addEventListener("online", refreshCatalog);
    return () => window.removeEventListener("online", refreshCatalog);
  }, [user]);

  async function login(username, password) {
    const form = new URLSearchParams();
    form.append("username", username);
    form.append("password", password);

    await api.post("/auth/login", form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    localStorage.removeItem("retail_access_token");

    const me = await api.get("/auth/me");
    localStorage.setItem("retail_user", JSON.stringify(me.data));
    setUser(me.data);
    syncOutbox().catch((err) => {
      console.error("Failed to resume syncing queued sales after login.", err);
    });
    return me.data;
  }

  async function signup(payload) {
    await api.post("/auth/signup", payload);
    localStorage.removeItem("retail_access_token");
    const me = await api.get("/auth/me");
    localStorage.setItem("retail_user", JSON.stringify(me.data));
    setUser(me.data);
    syncOutbox().catch((err) => {
      console.error("Failed to resume syncing queued sales after signup.", err);
    });
    return me.data;
  }

  async function finishLogout() {
    setLogoutPrompt(null);
    try {
      await clearCatalog();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
      return;
    }
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Could not invalidate the server session during logout.", err);
    }
    localStorage.removeItem("retail_access_token");
    if ("caches" in window) {
      caches.delete("api-variants");
    }
    localStorage.removeItem("retail_user");
    setUser(null);
  }

  async function logout() {
    try {
      const count = await unsyncedCount();
      if (count > 0) {
        setLogoutPrompt(count);
        requestAnimationFrame(() => logoutCancelRef.current?.focus());
        return;
      }
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
      return;
    }
    await finishLogout();
  }

  async function completeShopDeletion() {
    try {
      await clearShopData();
    } catch (err) {
      console.error("Could not clear all local shop data after deletion.", err);
    } finally {
      if ("caches" in window) {
        caches.delete("api-variants").catch((err) => {
          console.error("Could not clear the cached product catalog.", err);
        });
      }
      localStorage.removeItem("retail_user");
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signup, completeShopDeletion }}>
      {children}
      {logoutPrompt && (
        <div className="app-confirm-backdrop" role="presentation">
          <section className="app-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title" aria-describedby="logout-confirm-description">
            <h2 id="logout-confirm-title">Log out with sales waiting to sync?</h2>
            <p id="logout-confirm-description">
              {logoutPrompt} unsynced sale{logoutPrompt === 1 ? " is" : "s are"} saved on this device. They will stay here and sync when you log in again.
            </p>
            <div className="app-confirm-actions">
              <button ref={logoutCancelRef} type="button" onClick={() => setLogoutPrompt(null)}>Stay signed in</button>
              <button type="button" className="danger" onClick={finishLogout}>Log out</button>
            </div>
          </section>
        </div>
      )}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
