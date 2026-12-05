import { useState } from "react";
import Icon from "./Icon";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Month calendar for picking a booking date. Past days are disabled.
export default function BookingCalendar({ value, onChange, maxDaysAhead = 60 }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const max = new Date(today); max.setDate(max.getDate() + maxDaysAhead);
  const sel = value ? new Date(value + "T00:00") : today;
  const [month, setMonth] = useState(new Date(sel.getFullYear(), sel.getMonth(), 1));

  const first = (month.getDay() + 6) % 7; // weeks start Monday
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => {
    const n = i - first + 1;
    return n > 0 && n <= days ? new Date(month.getFullYear(), month.getMonth(), n) : null;
  });
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= max;

  return (
    <div className="bcal">
      <div className="bcal-head">
        <button type="button" className="icon-btn" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month"><Icon name="ChevronLeft" size={18} /></button>
        <strong>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button type="button" className="icon-btn" disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month"><Icon name="ChevronRight" size={18} /></button>
      </div>
      <div className="bcal-grid" role="grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="bcal-dow" aria-hidden="true">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const disabled = d < today || d > max;
          const key = iso(d);
          return (
            <button type="button" key={i} disabled={disabled} onClick={() => onChange(key)}
              className={`bcal-day ${key === value ? "on" : ""} ${key === iso(today) ? "today" : ""}`}
              aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} aria-pressed={key === value}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
