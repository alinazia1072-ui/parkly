import { useState } from "react";
import Icon from "./Icon";

export function Field({ label, error, hint, children, className = "" }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {children}
      {hint && !error && <small className="muted xs">{hint}</small>}
      {error && <em role="alert"><Icon name="CircleAlert" size={14} />{error}</em>}
    </label>
  );
}

export function PasswordInput({ value, onChange, id, autoComplete = "current-password", invalid, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} type={show ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder} aria-invalid={invalid || undefined} />
      <button type="button" className="pw-toggle" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
        <Icon name={show ? "EyeOff" : "Eye"} size={18} />
      </button>
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return <button type="button" className={`switch ${on ? "on" : ""}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><i /></button>;
}

export function Button({ variant = "", size = "", icon, children, className = "", ...rest }) {
  return (
    <button className={`btn ${variant} ${size} ${className}`.trim()} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />}
      {children}
    </button>
  );
}
