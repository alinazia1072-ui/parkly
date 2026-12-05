// SCREEN 4 — Parking details & booking
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import ParkingArt from "../components/ParkingArt";
import MapView, { osmSearchUrl } from "../components/MapView";
import BookingCalendar from "../components/BookingCalendar";
import { FavButton, Rating } from "../components/ParkingCard";
import { Availability, Breadcrumbs, Empty } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { FACILITIES, TYPES, addHours, fmtHours, hoursBetween, money, todayISO } from "../lib/format";

const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
export const to12 = (t) => { const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };

function initialTimes() {
  try {
    const s = JSON.parse(sessionStorage.getItem("parkly_last_search"));
    if (s?.date && s.date >= todayISO()) { const t = s.time || "10:00"; return { date: s.date, start: t, end: addHours(t, Number(s.hours) || 3) }; }
  } catch { /* ignore */ }
  return { date: todayISO(), start: "10:00", end: "13:00" };
}

const SECURITY = {
  cctv: "CCTV cameras cover entrances and every parking level",
  guard: "Security guard on site during opening hours",
  "247": "Staffed entrance, open 24 hours a day",
};

export default function ParkingDetails() {
  const { id } = useParams();
  const { hash } = useLocation();
  const { spaceById, me } = useDemo();
  const { openAuth } = useUI();
  const nav = useNavigate();
  const s = spaceById(id);
  const [img, setImg] = useState(0);
  const [f, setF] = useState(initialTimes);

  useEffect(() => {
    if (s && hash === "#book") setTimeout(() => document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }, [s, hash]);

  const hours = hoursBetween(f.start, f.end);
  const error = useMemo(() => {
    if (!s) return "";
    if (s.spotsLeft < 1) return "This space is full right now. Try another date later or a nearby space.";
    if (f.date === todayISO()) {
      const [h, m] = f.start.split(":").map(Number);
      const now = new Date();
      if (h * 60 + m < now.getHours() * 60 + now.getMinutes()) return "That arrival time has already passed today.";
    }
    if (hours <= 0) return "Departure must be after arrival on the same day.";
    if (hours < 1) return "The minimum booking is 1 hour.";
    return "";
  }, [s, f, hours]);

  if (!s) return <div className="container section"><Empty icon="MapPinOff" title="Parking space not found" action={<Link to="/explore" className="btn">Back to explore</Link>}>It may have been removed by its owner.</Empty></div>;

  const security = (s.facilities || []).filter((x) => SECURITY[x]);
  const reserve = () => {
    if (error) return;
    const go = () => nav(`/checkout/${s._id}?${new URLSearchParams({ date: f.date, start: f.start, end: f.end })}`);
    me ? go() : openAuth("login", { onDone: go });
  };

  return (
    <div className="container details">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Explore parking", to: "/explore" }, { label: s.name }]} />

      <div className="gallery">
        <div className="gallery-main"><ParkingArt seed={s._id} variant={img} /><span className="gallery-count">{img + 1} / 3</span></div>
        <div className="gallery-thumbs">
          {[0, 1, 2].map((v) => (
            <button key={v} className={img === v ? "on" : ""} onClick={() => setImg(v)} aria-label={`Show picture ${v + 1}`} aria-pressed={img === v}><ParkingArt seed={s._id} variant={v} /></button>
          ))}
        </div>
      </div>

      <div className="details-grid">
        <div className="details-main">
          <div className="row between top gap-sm">
            <div>
              <span className="type-chip static">{TYPES[s.parkingType] || "Parking"}</span>
              <h1 className="page-title">{s.name}</h1>
              <p className="muted row gap-xs"><Icon name="MapPin" size={16} />{s.address}, {s.city}</p>
            </div>
            <FavButton id={s._id} className="static" />
          </div>

          <div className="fact-row">
            <div className="fact"><Icon name="Star" /><div><Rating space={s} /><span>Rating</span></div></div>
            <div className="fact"><Icon name="Banknote" /><div><b>{money(s.pricePerHour)}</b><span>per hour</span></div></div>
            <div className="fact"><Icon name="SquareParking" /><div><b>{s.spotsLeft} / {s.totalSpots}</b><span>spots free</span></div></div>
            <div className="fact"><Icon name="Clock" /><div><b>{s.hours}</b><span>Opening hours</span></div></div>
          </div>

          <section className="card-sec">
            <h2>About this space</h2>
            <p className="muted">{s.description || "The owner hasn’t added a description yet."}</p>
            <div className="avail-meter">
              <div className="row between small"><Availability space={s} /><span className="muted xs">{Math.round(((s.totalSpots - s.spotsLeft) / s.totalSpots) * 100)}% occupied</span></div>
              <div className="hbar-track"><i style={{ width: `${(s.spotsLeft / s.totalSpots) * 100}%`, background: "var(--green)" }} /></div>
            </div>
          </section>

          <section className="card-sec">
            <h2>Facilities & amenities</h2>
            {s.facilities?.length ? (
              <div className="facility-grid">{s.facilities.map((x) => FACILITIES[x] && <div key={x} className="facility-tile"><Icon name={FACILITIES[x].icon} />{FACILITIES[x].label}</div>)}</div>
            ) : <p className="muted">No facilities listed.</p>}
          </section>

          <section className="card-sec">
            <h2>Security</h2>
            {security.length ? <ul className="ticks">{security.map((x) => <li key={x}><Icon name="ShieldCheck" size={17} />{SECURITY[x]}</li>)}</ul>
              : <p className="muted">The owner hasn’t listed any security features.</p>}
          </section>

          <section className="card-sec">
            <div className="row between"><h2>Location</h2><a className="link-btn small" href={osmSearchUrl(s)} target="_blank" rel="noreferrer">Open in OpenStreetMap <Icon name="ExternalLink" size={14} /></a></div>
            {typeof s.lat === "number" ? <MapView spaces={[s]} selectedId={s._id} height={260} single /> : <p className="muted">No map pin saved for this space.</p>}
          </section>
        </div>

        <aside className="details-side" id="book">
          <div className="book-panel">
            <div className="row between">
              <p><strong className="big-price">{money(s.pricePerHour)}</strong><span className="muted"> / hour</span></p>
              <Availability space={s} />
            </div>
            <div className="field"><span>Booking date</span><BookingCalendar value={f.date} onChange={(date) => setF({ ...f, date })} /></div>
            <div className="two">
              <label className="field"><span>Arrival</span>
                <select value={f.start} onChange={(e) => setF({ ...f, start: e.target.value, end: hoursBetween(e.target.value, f.end) >= 1 ? f.end : addHours(e.target.value, 2) })}>
                  {TIMES.map((t) => <option key={t} value={t}>{to12(t)}</option>)}
                </select>
              </label>
              <label className="field"><span>Departure</span>
                <select value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })}>
                  {TIMES.map((t) => <option key={t} value={t} disabled={t <= f.start}>{to12(t)}</option>)}
                  <option value="23:59">11:59 PM</option>
                </select>
              </label>
            </div>
            <div className="chips" aria-label="Quick duration">
              {[1, 2, 3, 4, 6, 8].map((h) => <button key={h} type="button" className={`chip-btn ${hours === h ? "on" : ""}`} onClick={() => setF({ ...f, end: addHours(f.start, h) })}>{h}h</button>)}
            </div>
            <div className="summary">
              <p className="sum-title">Booking summary</p>
              <div className="row between"><span className="muted">Date</span><span>{new Date(f.date + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span></div>
              <div className="row between"><span className="muted">Time</span><span>{to12(f.start)} – {to12(f.end)}</span></div>
              <div className="row between"><span className="muted">{money(s.pricePerHour)} × {hours > 0 ? fmtHours(Math.round(hours * 10) / 10) : "–"}</span><span>{hours > 0 ? money(Math.round(hours * s.pricePerHour)) : "–"}</span></div>
              <div className="row between total"><strong>Total</strong><strong>{hours > 0 ? money(Math.round(hours * s.pricePerHour)) : "–"}</strong></div>
            </div>
            {error && <p className="field-error"><Icon name="CircleAlert" size={15} />{error}</p>}
            <button className="btn block lg" disabled={!!error} onClick={reserve}>Reserve now</button>
            <p className="muted xs center">You won’t be charged yet. Free cancellation from your dashboard.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
