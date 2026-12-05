import { Link } from "react-router-dom";

export default function Logo({ to = "/", light = false }) {
  return (
    <Link to={to} className={`logo ${light ? "light" : ""}`} aria-label="Parkly home">
      <span className="logo-mark">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M8 19V5h5.2a4.3 4.3 0 0 1 0 8.6H8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      Parkly
    </Link>
  );
}
