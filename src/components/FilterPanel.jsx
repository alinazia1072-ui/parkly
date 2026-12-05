import Icon from "./Icon";
import { AREAS } from "../data/demoData";
import { FACILITIES, TYPES } from "../lib/format";

export const BLANK_FILTERS = { area: "", minPrice: "", maxPrice: "", availableOnly: false, types: [], facilities: [], sort: "recommended" };

export function applyFilters(spaces, q, f) {
  const term = q.trim().toLowerCase();
  let list = spaces.filter((s) => !term || `${s.name} ${s.address} ${s.area} ${s.city}`.toLowerCase().includes(term));
  if (f.area) list = list.filter((s) => s.area === f.area);
  if (f.minPrice !== "") list = list.filter((s) => s.pricePerHour >= Number(f.minPrice));
  if (f.maxPrice !== "") list = list.filter((s) => s.pricePerHour <= Number(f.maxPrice));
  if (f.availableOnly) list = list.filter((s) => s.spotsLeft > 0);
  if (f.types.length) list = list.filter((s) => f.types.includes(s.parkingType));
  if (f.facilities.length) list = list.filter((s) => f.facilities.every((x) => s.facilities?.includes(x)));
  const sorts = {
    recommended: (a, b) => (b.spotsLeft > 0) - (a.spotsLeft > 0) || (b.rating || 0) - (a.rating || 0),
    priceLow: (a, b) => a.pricePerHour - b.pricePerHour,
    priceHigh: (a, b) => b.pricePerHour - a.pricePerHour,
    nearest: (a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99),
    availability: (a, b) => b.spotsLeft - a.spotsLeft,
    rating: (a, b) => (b.rating || 0) - (a.rating || 0),
  };
  return [...list].sort(sorts[f.sort] || sorts.recommended);
}

export const activeCount = (f) => !!f.area + (f.minPrice !== "") + (f.maxPrice !== "") + f.availableOnly + f.types.length + f.facilities.length;

export function SortSelect({ value, onChange }) {
  return (
    <label className="sort">
      <span className="muted small">Sort by</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="recommended">Recommended</option>
        <option value="priceLow">Price: low to high</option>
        <option value="priceHigh">Price: high to low</option>
        <option value="nearest">Nearest</option>
        <option value="availability">Most spots free</option>
        <option value="rating">Top rated</option>
      </select>
    </label>
  );
}

export default function FilterPanel({ filters: f, onChange, open, onClose, resultCount }) {
  const toggleIn = (k, v) => onChange({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  return (
    <>
      <aside className={`filter-panel ${open ? "open" : ""}`} aria-label="Filters">
        <div className="filters">
          <div className="filters-head">
            <h3><Icon name="SlidersHorizontal" size={17} /> Filters</h3>
            <div className="row gap-xs">
              <button className="link-btn small" onClick={() => onChange({ ...BLANK_FILTERS, sort: f.sort })} disabled={!activeCount(f)}>Clear all</button>
              <button className="icon-btn mobile-only" onClick={onClose} aria-label="Close filters"><Icon name="X" /></button>
            </div>
          </div>
          <fieldset>
            <legend>Location</legend>
            <select value={f.area} onChange={(e) => onChange({ ...f, area: e.target.value })} aria-label="Area">
              <option value="">All areas in Lahore</option>
              {AREAS.map((a) => <option key={a.name} value={a.name}>{a.name}</option>)}
            </select>
          </fieldset>
          <fieldset>
            <legend>Price per hour (Rs)</legend>
            <div className="two">
              <input type="number" min="0" step="10" placeholder="Min" aria-label="Minimum price" value={f.minPrice} onChange={(e) => onChange({ ...f, minPrice: e.target.value })} />
              <input type="number" min="0" step="10" placeholder="Max" aria-label="Maximum price" value={f.maxPrice} onChange={(e) => onChange({ ...f, maxPrice: e.target.value })} />
            </div>
            <div className="chips">
              {[["", "100", "Under Rs 100"], ["100", "150", "Rs 100–150"], ["150", "", "Rs 150+"]].map(([a, b, l]) => (
                <button key={l} type="button" className={`chip-btn ${f.minPrice === a && f.maxPrice === b ? "on" : ""}`} onClick={() => onChange({ ...f, minPrice: a, maxPrice: b })}>{l}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Parking type</legend>
            {Object.entries(TYPES).map(([k, label]) => (
              <label key={k} className="check"><input type="checkbox" checked={f.types.includes(k)} onChange={() => toggleIn("types", k)} />{label}</label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Facilities</legend>
            {["ev", "cctv", "247", "accessible", "guard"].map((k) => (
              <label key={k} className="check"><input type="checkbox" checked={f.facilities.includes(k)} onChange={() => toggleIn("facilities", k)} /><Icon name={FACILITIES[k].icon} size={15} />{FACILITIES[k].label}</label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Availability</legend>
            <label className="check"><input type="checkbox" checked={f.availableOnly} onChange={(e) => onChange({ ...f, availableOnly: e.target.checked })} />Only show spaces with free spots</label>
          </fieldset>
          <button className="btn block mobile-only" onClick={onClose}>Show {resultCount} result{resultCount === 1 ? "" : "s"}</button>
        </div>
      </aside>
      {open && <div className="scrim filter-scrim" onClick={onClose} />}
    </>
  );
}
