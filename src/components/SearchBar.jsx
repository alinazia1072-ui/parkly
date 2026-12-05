import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { addRecentSearch, recentSearches } from "../lib/store";
import { todayISO } from "../lib/format";

export default function SearchBar({ base = "/explore", initial = {} }) {
  const nav = useNavigate();
  const [f, setF] = useState({ q: "", date: todayISO(), time: "10:00", hours: "3", ...initial });
  const [focus, setFocus] = useState(false);
  const recent = recentSearches();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e?.preventDefault();
    addRecentSearch(f.q);
    nav(`${base}?${new URLSearchParams({ q: f.q, date: f.date, time: f.time, hours: f.hours })}`);
  };
  return (
    <form className="searchbar" onSubmit={submit} role="search">
      <label className="sb-field grow loc">
        <span><Icon name="MapPin" size={14} />Location</span>
        <input value={f.q} onChange={set("q")} placeholder="Gulberg, Johar Town, DHA…" onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} />
        {focus && recent.length > 0 && (
          <div className="sb-recent">
            <span className="muted xs">Recent searches</span>
            {recent.map((r) => <button type="button" key={r} onMouseDown={() => setF({ ...f, q: r })}><Icon name="History" size={14} />{r}</button>)}
          </div>
        )}
      </label>
      <label className="sb-field">
        <span><Icon name="Calendar" size={14} />Date</span>
        <input type="date" value={f.date} min={todayISO()} onChange={set("date")} />
      </label>
      <label className="sb-field">
        <span><Icon name="Clock" size={14} />Arrival</span>
        <input type="time" value={f.time} step="1800" onChange={set("time")} />
      </label>
      <label className="sb-field">
        <span><Icon name="Hourglass" size={14} />Duration</span>
        <select value={f.hours} onChange={set("hours")}>
          {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((h) => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}
        </select>
      </label>
      <button className="btn sb-go"><Icon name="Search" size={18} />Search</button>
    </form>
  );
}
