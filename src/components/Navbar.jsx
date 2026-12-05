import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./Icon";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { initials } from "../lib/format";

export const dashPath = (me) => (me?.role === "owner" ? "/owner" : "/dashboard");

export function Avatar({ user, size = "" }) {
  return user?.avatar
    ? <img className={`avatar img ${size}`} src={user.avatar} alt="" />
    : <span className={`avatar ${size}`}>{initials(user?.name)}</span>;
}

export function ThemeToggle({ light }) {
  const { theme, setTheme } = useUI();
  const dark = theme === "dark";
  return (
    <button className={`icon-btn ${light ? "light" : ""}`} onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
      <Icon name={dark ? "Sun" : "Moon"} />
    </button>
  );
}

export function ProfileMenu() {
  const { me, logout } = useDemo();
  const { confirm, toast } = useUI();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();
  useEffect(() => {
    if (!open) return;
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const k = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  const doLogout = async () => {
    setOpen(false);
    if (await confirm({ title: "Log out of Parkly?", confirmText: "Log out", cancelText: "Stay", icon: "LogOut" })) { logout(); toast("Logged out", "info"); nav("/"); }
  };
  return (
    <div className="dd" ref={ref}>
      <button className="profile-btn" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>
        <Avatar user={me} /><span className="pname">{me.name}</span><Icon name="ChevronDown" size={16} />
      </button>
      {open && (
        <div className="dd-menu" role="menu" onClick={(e) => e.target.closest("a") && setOpen(false)}>
          <div className="dd-head col"><strong>{me.name}</strong><span className="muted xs">{me.email} · {me.role === "owner" ? "Parking owner" : "Customer"}</span></div>
          <Link to={dashPath(me)} className="dd-item" role="menuitem"><Icon name="LayoutDashboard" size={17} />Dashboard</Link>
          <Link to="/profile" className="dd-item" role="menuitem"><Icon name="UserRound" size={17} />Profile & settings</Link>
          <Link to="/explore" className="dd-item" role="menuitem"><Icon name="Search" size={17} />Find parking</Link>
          <button className="dd-item danger-text" role="menuitem" onClick={doLogout}><Icon name="LogOut" size={17} />Log out</button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { me } = useDemo();
  const { openAuth } = useUI();
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => setMenu(false), [loc.pathname]);
  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/explore", label: "Explore parking" },
    { to: "/map", label: "Parking map" },
    { to: dashPath(me), label: "Dashboard" },
  ];
  return (
    <header className="topnav">
      <div className="container topnav-in">
        <Logo />
        <nav className={`topnav-links ${menu ? "open" : ""}`} aria-label="Main">
          {links.map((l) => <NavLink key={l.label} to={l.to} end={l.end}>{l.label}</NavLink>)}
          {!me && (
            <div className="mobile-only nav-auth">
              <button className="btn ghost block" onClick={() => openAuth("login")}>Log in</button>
              <button className="btn block" onClick={() => openAuth("signup")}>Sign up</button>
            </div>
          )}
        </nav>
        <div className="row gap-sm">
          <ThemeToggle />
          {me ? <ProfileMenu /> : (
            <div className="desktop-only row gap-sm">
              <button className="link-btn" onClick={() => openAuth("login")}>Log in</button>
              <button className="btn sm" onClick={() => openAuth("signup")}>Sign up</button>
            </div>
          )}
          <button className="icon-btn menu-btn" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <Icon name={menu ? "X" : "Menu"} />
          </button>
        </div>
      </div>
      {menu && <div className="scrim nav-scrim" onClick={() => setMenu(false)} />}
    </header>
  );
}
