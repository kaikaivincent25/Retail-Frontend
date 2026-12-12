import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const { api, db, sync, salesApi } = vi.hoisted(() => ({
  api: { get: vi.fn(), post: vi.fn() },
  db: { clearCatalog: vi.fn(), clearShopData: vi.fn(), unsyncedCount: vi.fn() },
  sync: { syncOutbox: vi.fn() },
  salesApi: { refreshCatalogFromServer: vi.fn() },
}));

vi.mock("../services/api", () => ({ default: api }));
vi.mock("../db", () => db);
vi.mock("../sync", () => sync);
vi.mock("../services/salesApi", () => salesApi);
vi.mock("./ToastContext", () => ({ useToast: () => ({ showToast: vi.fn() }) }));

afterEach(cleanup);

function Probe() {
  const { user, loading, login, signup } = useAuth();
  return <div><output data-testid="loading">{String(loading)}</output><output data-testid="user">{user?.username || "anonymous"}</output><button onClick={() => login("demo-user", "demo-password")}>login</button><button onClick={() => signup({})}>signup</button></div>;
}

describe("AuthProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: { username: "cached-user", role: "cashier" } });
    salesApi.refreshCatalogFromServer.mockResolvedValue([]);
    sync.syncOutbox.mockResolvedValue(undefined);
  });

  it("hydrates the authenticated user and clears stale identity after a 401", async () => {
    localStorage.setItem("retail_user", JSON.stringify({ username: "stale-user" }));
    const error = Object.assign(new Error("expired"), { response: { status: 401 } });
    api.get.mockRejectedValueOnce(error);

    render(<AuthProvider><Probe /></AuthProvider>);

    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
    expect(screen.getByTestId("user")).toHaveTextContent("anonymous");
    expect(localStorage.getItem("retail_user")).toBeNull();
  });

  it("stores the user and resumes the outbox after login", async () => {
    const user = { username: "demo-user", role: "cashier" };
    api.get.mockResolvedValueOnce({ data: null }).mockResolvedValueOnce({ data: user });
    api.post.mockResolvedValue({ data: { access_token: "demo-token" } });
    render(<AuthProvider><Probe /></AuthProvider>);

    const loginButton = await screen.findByText("login");
    await act(async () => { loginButton.click(); });

    expect(screen.getByTestId("user")).toHaveTextContent("demo-user");
    expect(localStorage.getItem("retail_access_token")).toBe("demo-token");
    expect(JSON.parse(localStorage.getItem("retail_user"))).toEqual(user);
    expect(sync.syncOutbox).toHaveBeenCalled();
  });

  it("stores the signup token before loading the new account", async () => {
    const user = { username: "new-admin", role: "admin" };
    api.get.mockResolvedValueOnce({ data: null }).mockResolvedValueOnce({ data: user });
    api.post.mockResolvedValue({ data: { access_token: "signup-token" } });
    const view = render(<AuthProvider><Probe /></AuthProvider>);

    const signupButton = await view.findByText("signup");
    await act(async () => { signupButton.click(); });

    expect(localStorage.getItem("retail_access_token")).toBe("signup-token");
    expect(view.getByTestId("user")).toHaveTextContent("new-admin");
  });
});
