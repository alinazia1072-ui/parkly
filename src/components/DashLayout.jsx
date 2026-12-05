import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./Icon";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import { GlobalSearch, NotificationBell, ProfileMenu, ThemeToggle } from "./HeaderBits";
import { useUI } from "../context/UIContext";
import { read, write } from "../lib/store";
import { USE_MOCK } from "../lib/api";

const CUSTOMER = [
  { title: "Main", items: [
    { to: "/app", label: "Overview", icon: "LayoutDashboard", end: true },
    { to: "/app/find", label: "Find parking", icon: "Search" },
    { to: "/app/map", label: "Explore map", icon: "Map" },
    { to: "/app/bookings", label: "My bookings", icon: "CalendarDays" },
    { to: "/app/favourites", label: "Favourites", icon: "Heart" },
  ] },
  { title: "Account", items: [
    { to: "/app/profile", label: "My profile", icon: "UserRound" },
    { to: "/app/vehicle", label: "Vehicle details", icon: "Car" },
    { to: "/app/notifications", label: "Notifications", icon: "Bell", badge: true },
    { to: "/app/settings", label: "Settings", icon: "Settings" },
  ] },
];
const OWNER = [
  { title: "Main", items: [
    { to: "/owner", label: "Overview", icon: "LayoutDashboard", end: true },
    { to: "/owner/spaces", label: "My parking spaces", icon: "SquareParking", end: true },
    { to: "/owner/spaces/new", label: "Add parking", icon: "CirclePlus" },
    { to: "/owner/reservations", label: "Reservations", icon: "ClipboardList" },
    { to: "/owner/availability", label: "Availability", icon: "SlidersHorizontal" },
  ] },
  { title: "Analytics", items: [
    { to: "/owner/earnings", label: "Earnings", icon: "Wallet" },
    { to: "/owner/reports", label: "Performance reports", icon: "ChartColumn" },
  ] },
  { title: "Account", items: [
    { to: "/owner/profile", label: "Profile", icon: "UserRound" },
    { to: "/owner/notifications", label: "Notifications", icon: "Bell", badge: true },
    { to: "/owner/settings", label: "Settings", icon: "Settings" },
  ] },
];

export default function DashLayout() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const { confirm } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(() => read("parkly_sidebar_collapsed", false));
  const [mobile, setMobile] = useState(false);
  const groups = user.role === "owner" ? OWNER : CUSTOMER;

  useEffect(() => { setMobile(false); document.querySelector(".dash-main")?.scrollTo(0, 0); window.scrollTo(0, 0); }, [loc.pathname]);
  const toggle = () => { setCollapsed(!collapsed); write("parkly_sidebar_collapsed", !collapsed); };
  const doLogout = async () => {
    if (await confirm({ title: "Log out of Parkly?", confirmText: "Log out", cancelText: "Stay", icon: "LogOut" })) { logout(); nav("/"); }
  };

  return (
    <div className={`dash ${collapsed ? "collapsed" : ""}`}>
      <a href="#dash-main" className="skip">Skip to content</a>
      <aside className={`sidebar ${mobile ? "open" : ""}`} aria-label="Dashboard navigation">
        <div className="side-top">
          <Logo to="/" light />
          <button className="icon-btn light collapse-btn" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <Icon name={collapsed ? "PanelLeftOpen" : "PanelLeftClose"} />
          </button>
          <button className="icon-btn light mobile-only" onClick={() => setMobile(false)} aria-label="Close menu"><Icon name="X" /></button>
        </div>
        <div className="side-role">{user.role === "owner" ? "Owner workspace" : "Driver account"}</div>
        <nav className="side-nav">
          {groups.map((g) => (
            <div key={g.title} className="side-group">
              <p className="side-title">{g.title}</p>
              {g.items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end} className="side-link" title={collapsed ? i.label : undefined}>
                  <Icon name={i.icon} size={19} />
                  <span>{i.label}</span>
                  {i.badge && unread > 0 && <em className="side-badge">{unread}</em>}
                </NavLink>
              ))}
            </div>
          ))}
          <button className="side-link logout" onClick={doLogout} title={collapsed ? "Log out" : undefined}><Icon name="LogOut" size={19} /><span>Log out</span></button>
        </nav>
        {user.role !== "owner" && (
          <div className="side-promo">
            <Icon name="Sparkles" size={18} />
            <p>Heading out later? Book a spot now and skip the circling.</p>
            <NavLink to="/app/find" className="btn sm block">Find parking</NavLink>
          </div>
        )}
      </aside>
      {mobile && <div className="scrim" onClick={() => setMobile(false)} />}

      <div className="dash-body">
        <header className="dash-top">
          <button className="icon-btn menu-btn" onClick={() => setMobile(true)} aria-label="Open menu"><Icon name="Menu" /></button>
          <GlobalSearch base={user.role === "owner" ? "/explore" : "/app/find"} />
          <div className="row gap-sm push">
            {USE_MOCK && <span className="mode-chip" title="VITE_USE_MOCK=true — data is saved in this browser">Demo data</span>}
            <ThemeToggle />
            <NotificationBell />
            <ProfileMenu />
          </div>
        </header>
        <main className="dash-main" id="dash-main"><Outlet /></main>
      </div>
    </div>
  );
}
