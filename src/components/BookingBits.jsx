import { useEffect, useState } from "react";
import Icon from "./Icon";
import ReservationPass from "./ReservationPass";
import { Modal, StatusPill } from "./UI";
import { bookingState, fmtDate, fmtTime, money } from "../lib/format";
export const directionsUrl = (s) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${s?.address}, ${s?.city}`)}`;

const pad = (n) => String(n).padStart(2, "0");

export function Countdown({ start, end }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = new Date(start).getTime(), e = new Date(end).getTime();
  const before = now < s;
  const left = Math.max(0, (before ? s : e) - now);
  const pct = before ? 0 : Math.min(100, ((now - s) / (e - s)) * 100);
  const d = Math.floor(left / 86400000), h = Math.floor((left % 86400000) / 3600000), m = Math.floor((left % 3600000) / 60000), sec = Math.floor((left % 60000) / 1000);
  return (
    <div className="timer-card">
      <div className="row between"><span className="timer-icon"><Icon name="Timer" size={18} /></span><span className="live-chip">{before ? "Upcoming" : left ? "Live" : "Ended"}</span></div>
      <p className="xs upper">{before ? "Starts in" : "Time remaining"}</p>
      <div className="clock">{d > 0 ? `${d}d ${h}h ${pad(m)}m` : `${h}:${pad(m)}:${pad(sec)}`}</div>
      <div className="bar"><i style={{ width: pct + "%" }} /></div>
      <div className="row between xs"><span>{fmtTime(start)}</span><span>{fmtTime(end)}</span></div>
      <p className="xs">We’ll remind you before your booking starts.</p>
    </div>
  );
}

export function ActiveBooking({ b, onCancel, onExtend, onOpen }) {
  return (
    <div className="active-wrap">
      <div className="active-card">
        <div className="row between">
          <span className="chip-coral">{bookingState(b) === "ongoing" ? "Active booking" : "Next booking"}</span>
          <button onClick={() => onOpen(b)} className="link-btn light small">View details</button>
        </div>
        <div className="row between top gap">
          <div className="row gap-sm top">
            <span className="p-badge"><Icon name="SquareParking" size={20} /></span>
            <div>
              <h3>{b.space?.name}</h3>
              <p className="xs dim row gap-xs"><Icon name="MapPin" size={13} />{b.space?.address}</p>
            </div>
          </div>
          <ReservationPass code={b.code} size={84} />
        </div>
        <div className="meta">
          <div><span>Date</span><strong>{fmtDate(b.startsAt)}</strong></div>
          <div><span>Time</span><strong>{fmtTime(b.startsAt)} – {fmtTime(b.endsAt)}</strong></div>
          <div><span>Spot</span><strong className="accent">{b.spot}</strong></div>
        </div>
        <div className="row gap-sm wrap">
          <a className="btn grow" href={directionsUrl(b.space)} target="_blank" rel="noreferrer"><Icon name="Navigation" size={17} />Get directions</a>
          <button className="btn ghost light" onClick={() => onExtend(b)}>Extend time</button>
          <button className="btn ghost light" onClick={() => onCancel(b)}>Cancel</button>
        </div>
      </div>
      <Countdown start={b.startsAt} end={b.endsAt} />
    </div>
  );
}

export function BookingRow({ b, onOpen }) {
  const st = bookingState(b);
  return (
    <button className="booking-row" onClick={() => onOpen(b)}>
      <span className="br-date"><b>{new Date(b.startsAt).getDate()}</b><span>{fmtDate(b.startsAt, { month: "short" })}</span></span>
      <span className="br-main">
        <b className="ellipsis">{b.space?.name || "Deleted space"}</b>
        <span className="muted small">{fmtTime(b.startsAt)} – {fmtTime(b.endsAt)} · {b.spot}</span>
      </span>
      <StatusPill state={st} />
      <span className="br-amount">{money(b.amount)}</span>
      <Icon name="ChevronRight" size={18} className="muted" />
    </button>
  );
}

export function BookingModal({ b, onClose, onCancel, onExtend, owner }) {
  const st = bookingState(b);
  const live = st === "upcoming" || st === "ongoing";
  return (
    <Modal title="Reservation details" onClose={onClose}>
      <div className="bm">
        <div className="row between top">
          <div>
            <span className="muted xs">Reservation ID</span>
            <p className="code">{b.code}</p>
            <h3>{b.space?.name}</h3>
            <p className="muted small">{b.space?.address}, {b.space?.city}</p>
          </div>
          <ReservationPass code={b.code} size={92} />
        </div>
        <dl className="ticket-grid">
          <div><dt>Status</dt><dd><StatusPill state={st} /></dd></div>
          <div><dt>Date</dt><dd>{fmtDate(b.startsAt)}</dd></div>
          <div><dt>Arrival</dt><dd>{fmtTime(b.startsAt)}</dd></div>
          <div><dt>Departure</dt><dd>{fmtTime(b.endsAt)}</dd></div>
          <div><dt>Spot</dt><dd>{b.spot}</dd></div>
          <div><dt>Total</dt><dd>{money(b.amount)}</dd></div>
          {owner && b.customer && <>
            <div><dt>Customer</dt><dd>{b.customer.name}</dd></div>
            <div><dt>Contact</dt><dd className="ellipsis">{b.customer.phone || b.customer.email}</dd></div>
            <div><dt>Vehicle</dt><dd>{b.customer.vehicle?.plate || "Not added"}</dd></div>
          </>}
        </dl>
        {!owner && (
          <div className="row gap-sm wrap">
            {live && <button className="btn" onClick={() => onExtend(b)}>Extend 1 hour</button>}
            <a className="btn ghost" href={directionsUrl(b.space)} target="_blank" rel="noreferrer">Directions</a>
            <button className="btn ghost" onClick={() => window.print()}><Icon name="Printer" size={16} />Print</button>
            {live && <button className="btn ghost danger-text" onClick={() => onCancel(b)}>Cancel booking</button>}
          </div>
        )}
      </div>
    </Modal>
  );
}
