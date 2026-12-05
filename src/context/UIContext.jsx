import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { read, write } from "../lib/store";
import AuthModal from "../components/AuthModal";

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [theme, setThemeState] = useState(() => read("parkly_theme", "light"));
  const [auth, setAuth] = useState(null); // { mode, role, onDone }
  const resolver = useRef(null);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const setTheme = (t) => { setThemeState(t); write("parkly_theme", t); };

  const toast = useCallback((message, type = "success") => {
    const id = Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const confirm = useCallback((opts) => new Promise((resolve) => {
    resolver.current = resolve;
    setDialog(opts);
  }), []);
  const openAuth = useCallback((mode = "login", opts = {}) => setAuth({ mode, ...opts }), []);
  const close = (v) => { resolver.current?.(v); setDialog(null); };

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog]);

  return (
    <UIContext.Provider value={{ toast, confirm, theme, setTheme, openAuth }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon name={t.type === "error" ? "CircleAlert" : t.type === "info" ? "Info" : "CircleCheck"} size={18} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
      {auth && <AuthModal {...auth} onClose={() => setAuth(null)} />}
      {dialog && (
        <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
          <div className="modal sm" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
            <div className={`modal-icon ${dialog.danger ? "danger" : ""}`}><Icon name={dialog.icon || (dialog.danger ? "TriangleAlert" : "CircleHelp")} /></div>
            <h3 id="dlg-title">{dialog.title}</h3>
            {dialog.body && <p className="muted">{dialog.body}</p>}
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => close(false)}>{dialog.cancelText || "Keep it"}</button>
              <button className={`btn ${dialog.danger ? "danger" : ""}`} autoFocus onClick={() => close(true)}>{dialog.confirmText || "Confirm"}</button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
}
