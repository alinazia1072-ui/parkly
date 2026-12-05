import { Link } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./Icon";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p className="footer-text">Find, book and pay for parking before you leave home. Built for busy Lahore streets.</p>
          <div className="row gap-sm">
            {["Instagram", "Facebook", "Linkedin"].map((n) => <span key={n} className="social" aria-hidden="true"><Icon name={n} size={18} /></span>)}
          </div>
        </div>
        <div><h4>Drivers</h4><Link to="/explore">Explore parking</Link><Link to="/map">Parking map</Link><Link to="/dashboard">My bookings</Link></div>
        <div><h4>Owners</h4><Link to="/owner">Owner dashboard</Link><Link to="/owner?tab=listings">Manage listings</Link><Link to="/owner?tab=analytics">Analytics</Link></div>
        <div><h4>Account</h4><Link to="/profile">Profile & settings</Link><a href="/#how">How it works</a><a href="mailto:support@parkly.example">support@parkly.example</a></div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Parkly – Smart Parking Reservation System (Final Year Project)</span>
        <span>Frontend demonstration · Map data © OpenStreetMap contributors</span>
      </div>
    </footer>
  );
}
