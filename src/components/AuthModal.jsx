import { useState } from "react";
import Icon from "./Icon";
import Logo from "./Logo";
import { Field, PasswordInput } from "./Form";
import { useDemo } from "../context/DemoContext";

// Login / sign-up is a modal (not a screen). Accounts are demo accounts stored in this browser.
export default function AuthModal({ mode: startMode = "login", role: startRole = "driver", onClose, onDone }) {
  const demo = useDemo();
  const [mode, setMode] = useState(startMode);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", confirm: "", role: startRole });
  const [errs, setErrs] = useState({});
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const finish = (u) => { onClose(); onDone?.(u); };
  const submit = (e) => {
    e.preventDefault();
    const v = {};
    if (mode === "signup" && f.name.trim().length < 2) v.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = "Enter a valid email address";
    if (mode === "signup" && f.phone && !/^(\+92|0)3\d{9}$/.test(f.phone.replace(/[\s-]/g, ""))) v.phone = "e.g. 0300 1234567";
    if (f.password.length < (mode === "signup" ? 6 : 1)) v.password = mode === "signup" ? "At least 6 characters" : "Enter your password";
    if (mode === "signup" && f.confirm !== f.password) v.confirm = "Passwords don’t match";
    setErrs(v);
    if (Object.keys(v).length) return;
    try {
      finish(mode === "login" ? demo.login(f.email, f.password) : demo.signup(f));
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal auth-modal" role="dialog" aria-modal="true" aria-label={mode === "login" ? "Log in" : "Sign up"}>
        <aside className="auth-modal-art">
          <Logo light to="#" />
          <div>
            <h2>{f.role === "owner" && mode === "signup" ? "Turn empty bays into income." : "Parking, sorted before you set off."}</h2>
            <p>Reserve a guaranteed bay at malls, markets and offices across Lahore.</p>
          </div>
          <div className="auth-modal-chip"><Icon name="CircleCheck" size={16} /><span><b>Spot B12 reserved</b> Liberty Market · 10:00 – 13:00</span></div>
        </aside>
        <div className="auth-modal-form">
          <button className="icon-btn close-x" onClick={onClose} aria-label="Close"><Icon name="X" /></button>
          <div className="seg sm auth-tabs">
            <button className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setError(""); setErrs({}); }}>Log in</button>
            <button className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setError(""); setErrs({}); }}>Sign up</button>
          </div>
          <h3 className="auth-title">{mode === "login" ? "Welcome back" : "Create your account"}</h3>

          <div className="quick-demo">
            <span className="muted xs">One-click demo accounts</span>
            <div className="row gap-xs wrap">
              <button type="button" className="chip-btn" onClick={() => finish(demo.loginAs("driver-demo"))}><Icon name="Car" size={14} />Alex · driver</button>
              <button type="button" className="chip-btn" onClick={() => finish(demo.loginAs("owner-demo"))}><Icon name="SquareParking" size={14} />Sana · owner</button>
            </div>
          </div>

          <form className="form" onSubmit={submit} noValidate>
            {mode === "signup" && (
              <>
                <div className="seg sm" role="radiogroup" aria-label="Account type">
                  <button type="button" role="radio" aria-checked={f.role === "driver"} className={f.role === "driver" ? "on" : ""} onClick={() => setF({ ...f, role: "driver" })}><Icon name="Car" size={15} />I need parking</button>
                  <button type="button" role="radio" aria-checked={f.role === "owner"} className={f.role === "owner" ? "on" : ""} onClick={() => setF({ ...f, role: "owner" })}><Icon name="SquareParking" size={15} />I own a space</button>
                </div>
                <Field label="Full name" error={errs.name}><input autoComplete="name" value={f.name} onChange={set("name")} /></Field>
              </>
            )}
            <Field label="Email" error={errs.email}><input type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@example.com" /></Field>
            {mode === "signup" && <Field label="Phone (optional)" error={errs.phone}><input type="tel" value={f.phone} onChange={set("phone")} placeholder="0300 1234567" /></Field>}
            <div className="field">
              <label htmlFor="auth-pw">Password</label>
              <PasswordInput id="auth-pw" value={f.password} onChange={set("password")} invalid={!!errs.password} autoComplete={mode === "login" ? "current-password" : "new-password"} />
              {errs.password && <em>{errs.password}</em>}
            </div>
            {mode === "signup" && (
              <div className="field">
                <label htmlFor="auth-pw2">Confirm password</label>
                <PasswordInput id="auth-pw2" value={f.confirm} onChange={set("confirm")} invalid={!!errs.confirm} autoComplete="new-password" />
                {errs.confirm && <em>{errs.confirm}</em>}
              </div>
            )}
            {error && <div className="alert error" role="alert"><Icon name="CircleAlert" size={18} /><span>{error}</span></div>}
            <button className="btn block lg">{mode === "login" ? "Log in" : "Create account"}</button>
          </form>
          <p className="muted xs center">Demo accounts are saved in this browser only. Passwords: <b>demo123</b>.</p>
        </div>
      </div>
    </div>
  );
}
