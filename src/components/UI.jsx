import { Link } from "react-router-dom";
import Icon from "./Icon";

export function Empty({ icon = "Inbox", title, children, action }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={26} /></span>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ h = 16, w = "100%", r = 8, style }) {
  return <span className="skeleton" style={{ height: h, width: w, borderRadius: r, ...style }} />;
}
export function CardSkeleton() {
  return (
    <div className="space-card">
      <Skeleton h={150} r={0} />
      <div className="space-body"><Skeleton w="70%" /><Skeleton w="50%" h={12} /><Skeleton w="40%" /></div>
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="alert error" role="alert">
      <Icon name="CircleAlert" size={18} />
      <span>{message}</span>
      {onRetry && <button className="link-btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function DemoBadge({ children = "Demo" }) {
  return <span className="demo-badge" title="Frontend demonstration — not stored on the server"><Icon name="FlaskConical" size={13} />{children}</span>;
}

export function StatCard({ icon, label, value, hint, tone = "navy" }) {
  return (
    <div className="stat">
      <span className={`stat-icon ${tone}`}><Icon name={icon} /></span>
      <div>
        <p className="muted small">{label}</p>
        <strong className="stat-value">{value}</strong>
        {hint && <p className="muted xs">{hint}</p>}
      </div>
    </div>
  );
}

export function StatusPill({ state }) {
  const label = { upcoming: "Upcoming", ongoing: "In progress", completed: "Completed", cancelled: "Cancelled" }[state] || state;
  return <span className={`pill ${state}`}>{label}</span>;
}

export function Availability({ space }) {
  const pct = space.totalSpots ? space.spotsLeft / space.totalSpots : 0;
  const tone = space.spotsLeft === 0 ? "full" : pct < 0.25 ? "low" : "ok";
  const text = space.spotsLeft === 0 ? "Full" : `${space.spotsLeft} of ${space.totalSpots} free`;
  return <span className={`avail ${tone}`}><i />{text}</span>;
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((c, i) => (
        <span key={i}>
          {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          {i < items.length - 1 && <Icon name="ChevronRight" size={14} />}
        </span>
      ))}
    </nav>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="X" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHead({ title, sub, actions, crumbs }) {
  return (
    <div className="page-head">
      <div>
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="page-title">{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {actions && <div className="row gap-sm wrap">{actions}</div>}
    </div>
  );
}

// Named to match the component list in the project brief.
export const StatisticsCard = StatCard;

export function Table({ columns, rows, onRowClick, empty = "Nothing to show." }) {
  if (!rows.length) return <p className="muted pad">{empty}</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id} onClick={onRowClick ? () => onRowClick(r) : undefined} tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? (e) => e.key === "Enter" && onRowClick(r) : undefined} className={onRowClick ? "clickable" : ""}>
              {columns.map((c) => <td key={c.key} data-label={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
