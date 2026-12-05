// SCREEN 1 — Home
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import SearchBar from "../components/SearchBar";
import ParkingCard from "../components/ParkingCard";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { AREAS } from "../data/demoData";

const STEPS = [
  { icon: "Search", t: "Find your spot", d: "Search by destination, date and arrival time. Compare price, distance and facilities." },
  { icon: "CalendarCheck", t: "Book in seconds", d: "Pick your hours, check the total and confirm. Your bay is held for you." },
  { icon: "Navigation", t: "Park & go", d: "Follow directions and show your reservation pass at the gate." },
];
const WHY = [
  { icon: "ShieldCheck", t: "Guaranteed spot", d: "Your bay is reserved before you leave home." },
  { icon: "BadgePercent", t: "Clear prices", d: "Hourly rate and total shown up front, with no extra fee at the gate." },
  { icon: "Zap", t: "EV-ready lots", d: "Filter for EV charging, CCTV and covered parking." },
  { icon: "CalendarX", t: "Cancel any time", d: "Plans changed? Cancel from your dashboard in one tap." },
];
// Sample testimonials for the demo — not real customer reviews.
const QUOTES = [
  { q: "I stopped circling Liberty on weekends. I book from home and drive straight in.", n: "Hamza R.", r: "Driver, Gulberg" },
  { q: "Listing our basement took ten minutes, and the bays now fill up on weekdays.", n: "Ayesha K.", r: "Space owner" },
  { q: "Being able to filter for EV charging is exactly what I needed.", n: "Bilal S.", r: "Driver, Johar Town" },
];

export default function Home() {
  const { spaces, me } = useDemo();
  const { openAuth } = useUI();
  const featured = spaces.filter((s) => s.spotsLeft > 0).sort((a, b) => b.rating - a.rating).slice(0, 3);
  const freeNow = spaces.reduce((n, s) => n + s.spotsLeft, 0);
  const bays = spaces.reduce((n, s) => n + s.totalSpots, 0);
  const avg = spaces.length ? (spaces.reduce((n, s) => n + (s.rating || 0), 0) / spaces.length).toFixed(1) : "–";
  const cheapest = spaces.length ? Math.min(...spaces.map((s) => s.pricePerHour)) : 0;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow-pill"><i />{freeNow} spots free right now in Lahore</span>
            <h1>Find your perfect parking spot.</h1>
            <p className="lead">Reserve a guaranteed bay at malls, markets and offices before you leave home. Less circling, more living.</p>
          </div>
          <HeroArt cheapest={cheapest} />
          <div className="hero-search"><SearchBar /></div>
          <ul className="trust">
            <li><Icon name="ShieldCheck" size={16} />Secure checkout</li>
            <li><Icon name="Zap" size={16} />Instant confirmation</li>
            <li><Icon name="RotateCcw" size={16} />Free cancellation</li>
          </ul>
        </div>
      </section>

      <section className="container section">
        <div className="sec-head">
          <div><h2>Featured parking</h2><p className="muted">Top-rated spaces with spots available today.</p></div>
          <Link to="/explore" className="link-btn">View all spaces <Icon name="ArrowRight" size={16} /></Link>
        </div>
        <div className="grid-3">{featured.map((s) => <ParkingCard key={s._id} space={s} />)}</div>
      </section>

      <section className="container section">
        <div className="sec-head"><div><h2>Popular locations</h2><p className="muted">Jump straight to the areas drivers search most.</p></div></div>
        <div className="areas">
          {AREAS.map((a, i) => {
            const n = spaces.filter((s) => s.area === a.name).length;
            return (
              <Link key={a.name} to={`/explore?area=${encodeURIComponent(a.name)}`} className={`area a${i}`}>
                <Icon name="MapPin" size={18} />
                <strong>{a.name}</strong>
                <span>{a.note}</span>
                <span className="area-count">{n} space{n === 1 ? "" : "s"}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="band" id="how">
        <div className="container">
          <div className="sec-head light"><div><h2>How Parkly works</h2><p>Three steps from search to a reserved bay.</p></div></div>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.t} className="step">
                <span className="step-n">{i + 1}</span>
                <span className="step-icon"><Icon name={s.icon} /></span>
                <h3>{s.t}</h3><p>{s.d}</p>
              </li>
            ))}
          </ol>
          <Link to="/explore" className="btn">Start searching</Link>
        </div>
      </section>

      <section className="container section why">
        <div>
          <h2>Why choose Parkly</h2>
          <p className="muted">Everything you need to know about a car park before you drive there.</p>
          <div className="stats-strip">
            <div><strong>{spaces.length}</strong><span>parking spaces</span></div>
            <div><strong>{bays}</strong><span>bays across Lahore</span></div>
            <div><strong>{avg}</strong><span>average rating</span></div>
          </div>
        </div>
        <div className="why-grid">
          {WHY.map((w) => (
            <div key={w.t} className="why-card">
              <span className="why-icon"><Icon name={w.icon} /></span>
              <h3>{w.t}</h3><p className="muted small">{w.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="sec-head"><div><h2>What people say</h2><p className="muted xs">Sample testimonials for the project demonstration.</p></div></div>
        <div className="grid-3">
          {QUOTES.map((t) => (
            <figure key={t.n} className="quote">
              <div className="stars" aria-label="5 stars">{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="Star" size={15} fill="currentColor" />)}</div>
              <blockquote>“{t.q}”</blockquote>
              <figcaption><span className="avatar sm">{t.n[0]}</span><span className="col"><b>{t.n}</b><span className="muted xs">{t.r}</span></span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="cta">
          <div>
            <h2>Own a driveway, basement or lot?</h2>
            <p>List it on Parkly, set your hourly rate and track every reservation from your owner dashboard.</p>
          </div>
          <div className="row gap-sm wrap">
            {me?.role === "owner" ? <Link to="/owner?tab=listings" className="btn light-btn">Manage my spaces</Link>
              : <button className="btn light-btn" onClick={() => openAuth("signup", { role: "owner" })}>List your space</button>}
            <Link to="/map" className="btn ghost light">Open the map</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function HeroArt({ cheapest }) {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 420 340" className="hero-map">
        <rect width="420" height="340" rx="28" fill="var(--map-bg)" />
        <path d="M0 120 L420 70 L420 110 L0 160Z" fill="var(--map-road)" />
        <path d="M250 0 L290 0 L240 340 L200 340Z" fill="var(--map-road)" />
        <path d="M0 260 L420 230 L420 250 L0 280Z" fill="var(--map-road)" />
        <rect x="30" y="180" width="120" height="60" rx="10" fill="var(--map-block)" />
        <rect x="300" y="140" width="90" height="70" rx="10" fill="var(--map-block)" />
        <rect x="40" y="20" width="150" height="70" rx="10" fill="var(--map-block)" />
        <rect x="310" y="270" width="90" height="50" rx="10" fill="var(--map-block)" />
        <path d="M95 215 C 150 190, 190 150, 238 130" stroke="var(--coral)" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" fill="none" />
      </svg>
      <span className="hpin p1">Rs 150</span>
      <span className="hpin p2">Rs 200</span>
      <span className="hpin p3 hot"><b>P</b></span>
      <div className="hcard c1">
        <span className="hc-icon"><Icon name="SquareParking" size={18} /></span>
        <div><b>Best match nearby</b><span>Liberty Market · 0.8 km</span></div>
      </div>
      <div className="hcard c2">
        <span className="hc-icon ok"><Icon name="Check" size={16} /></span>
        <div><b>Spot B12 reserved</b><span>From Rs {cheapest}/hr</span></div>
      </div>
    </div>
  );
}
