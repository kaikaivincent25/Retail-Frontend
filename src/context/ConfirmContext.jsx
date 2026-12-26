import { createContext, useContext, useEffect, useRef, useState } from "react";
import "./ConfirmContext.css";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const cancelRef = useRef(null);

  function confirm(message, options = {}) {
    return new Promise((resolve) => {
      setRequest({ message, resolve, ...options });
      requestAnimationFrame(() => cancelRef.current?.focus());
    });
  }

  function close(value) {
    request?.resolve(value);
    setRequest(null);
  }

  useEffect(() => {
    if (!request) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") close(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [request]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <div className="confirm-dialog-backdrop">
          <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message">
            <h2 id="confirm-dialog-title">{request.title || "Please confirm"}</h2>
            <p id="confirm-dialog-message">{request.message}</p>
            <div className="confirm-dialog-actions">
              <button ref={cancelRef} type="button" onClick={() => close(false)}>Cancel</button>
              <button type="button" className={request.danger === false ? "" : "danger"} onClick={() => close(true)}>{request.confirmLabel || "Continue"}</button>
            </div>
          </section>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  return useContext(ConfirmContext);
}
