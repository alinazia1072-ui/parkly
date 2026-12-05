import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar, { ProfileMenu, ThemeToggle, dashPath } from "./Navbar";
import Footer from "./Footer";
import Logo from "./Logo";
import Icon from "./Icon";
import { Empty } from "./UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { read, write } from "../lib/store";

function useScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
}

export function PublicLayout({ noFooter }) {
  useScrollTop();
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <main id="main" className={noFooter ? "main-fill" : ""}><Outlet /></main>
      {!noFooter && <Footer />}
    </>
  );
}

// Screens that need an account show a login prompt instead of redirecting away.
export function RequireLogin({ children, role }) {
  const { me, loginAs } = useDemo();
  const { openAuth } = useUI();
  if (!me) {
    return (
      <div className="container section gate">
        <Empty icon="LockKeyhole" title="Log in to continue"
          action={<div className="row gap-sm wrap center-row">
            <button className="btn" onClick={() => openAuth("login", { role })}>Log in</button>
            <button className="btn ghost" onClick={() => openAuth("signup", { role })}>Create account</button>
          </div>}>
          This screen uses your account. Use a one-click demo account in the login window to explore it.
        </Empty>
      </div>
    );
  }
  if (role && me.role !== role) {
    const owner = role === "owner";
    return (
      <div className="container section gate">
        <Empty icon={owner ? "SquareParking" : "Car"} title={owner ? "This is the parking owner dashboard" : "This is the driver dashboard"}
          action={<button className="btn" onClick={() => loginAs(owner ? "owner-demo" : "driver-demo")}>Switch to the demo {owner ? "owner" : "driver"} account</button>}>
          You’re logged in as a {me.role === "owner" ? "parking owner" : "driver"}.
        </Empty>
      </div>
    );
  }
  return children;
}

export function DashLayout() {
  useScrollTop();
  const { me, logout } = useDemo();
  const { confirm } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(() => read("parkly_sidebar_collapsed", false));
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);

  return (
    <div className={`dash ${collapsed ? "collapsed" : ""}`}>
      <a href="#dash-main" className="skip">Skip to content</a>
      <Sidebar collapsed={collapsed} open={open} onClose={() => setOpen(false)}
        onCollapse={() => { setCollapsed(!collapsed); write("parkly_sidebar_collapsed", !collapsed); }}
        onLogout={async () => { if (await confirm({ title: "Log out of Parkly?", confirmText: "Log out", icon: "LogOut" })) { logout(); nav("/"); } }} />
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="dash-body">
        <header className="dash-top">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="Menu" /></button>
          <div className="dash-top-title">
            <span className="mode-chip" title="All data on these screens is demo data saved in this browser"><Icon name="FlaskConical" size={13} />Demo data</span>
          </div>
          <div className="row gap-sm push">
            <ThemeToggle />
            {me && <ProfileMenu />}
          </div>
        </header>
        <main className="dash-main" id="dash-main"><Outlet /></main>
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, open, onClose, onCollapse, onLogout }) {
  const { me } = useDemo();
  const loc = useLocation();
  const tab = new URLSearchParams(loc.search).get("tab") || "overview";
  const owner = me?.role === "owner";
  const groups = owner ? [
    { title: "Owner", items: [
      { to: "/owner?tab=overview", label: "Overview", icon: "LayoutDashboard", on: loc.pathname === "/owner" && tab === "overview" },
      { to: "/owner?tab=listings", label: "My parking spaces", icon: "SquareParking", on: loc.pathname === "/owner" && tab === "listings" },
      { to: "/owner?tab=reservations", label: "Reservations", icon: "ClipboardList", on: loc.pathname === "/owner" && tab === "reservations" },
      { to: "/owner?tab=analytics", label: "Analytics", icon: "ChartColumn", on: loc.pathname === "/owner" && tab === "analytics" },
    ] },
  ] : [
    { title: "Main", items: [
      { to: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
      { to: "/explore", label: "Explore parking", icon: "Search" },
      { to: "/map", label: "Parking map", icon: "Map" },
    ] },
  ];
  groups.push({ title: "Account", items: [{ to: "/profile", label: "Profile & settings", icon: "UserRound" }] });

  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Dashboard navigation">
      <div className="side-top">
        <Logo to="/" light />
        <button className="icon-btn light collapse-btn" onClick={onCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <Icon name={collapsed ? "PanelLeftOpen" : "PanelLeftClose"} />
        </button>
        <button className="icon-btn light mobile-only" onClick={onClose} aria-label="Close menu"><Icon name="X" /></button>
      </div>
      <div className="side-role">{owner ? "Owner workspace" : "Driver account"}</div>
      <nav className="side-nav">
        {groups.map((g) => (
          <div key={g.title} className="side-group">
            <p className="side-title">{g.title}</p>
            {g.items.map((i) => (
              <NavLink key={i.to} to={i.to} end title={collapsed ? i.label : undefined}
                className={({ isActive }) => `side-link ${(i.on ?? isActive) ? "active" : ""}`}>
                <Icon name={i.icon} size={19} /><span>{i.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
        <div className="side-group">
          <NavLink to="/" end className="side-link" title={collapsed ? "Back to home" : undefined}><Icon name="House" size={19} /><span>Back to home</span></NavLink>
          <button className="side-link" onClick={onLogout} title={collapsed ? "Log out" : undefined}><Icon name="LogOut" size={19} /><span>Log out</span></button>
        </div>
      </nav>
      {!owner && (
        <div className="side-promo">
          <Icon name="Sparkles" size={18} />
          <p>Heading out later? Book a spot now and skip the circling.</p>
          <NavLink to="/explore" className="btn sm block">Find parking</NavLink>
        </div>
      )}
    </aside>
  );
}
