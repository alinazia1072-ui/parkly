// SCREEN 2 — Explore parking (list view + filters)
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import ParkingCard from "../components/ParkingCard";
import FilterPanel, { BLANK_FILTERS, SortSelect, activeCount, applyFilters } from "../components/FilterPanel";
import { Breadcrumbs, DemoBadge, Empty } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { addRecentSearch } from "../lib/store";
import { FACILITIES, TYPES } from "../lib/format";

export function rememberSearch(params) {
  const date = params.get("date");
  if (date) sessionStorage.setItem("parkly_last_search", JSON.stringify({ date, time: params.get("time"), hours: params.get("hours") }));
}

export default function Explore() {
  const { spaces } = useDemo();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const [term, setTerm] = useState(q);
  const [f, setF] = useState({ ...BLANK_FILTERS, area: params.get("area") || "" });
  const [drawer, setDrawer] = useState(false);

  useEffect(() => { rememberSearch(params); setTerm(params.get("q") || ""); }, [params]);
  useEffect(() => { const a = params.get("area"); if (a !== null) setF((x) => ({ ...x, area: a })); }, [params]);

  const results = useMemo(() => applyFilters(spaces, q, f), [spaces, q, f]);
  const n = activeCount(f);

  const search = (e) => {
    e.preventDefault();
    addRecentSearch(term);
    const p = new URLSearchParams(params);
    term ? p.set("q", term) : p.delete("q");
    setParams(p);
  };
  const chips = [
    f.area && { k: "area", label: f.area, clear: { area: "" } },
    (f.minPrice || f.maxPrice) && { k: "price", label: `Rs ${f.minPrice || 0} – ${f.maxPrice || "any"}`, clear: { minPrice: "", maxPrice: "" } },
    f.availableOnly && { k: "av", label: "Available only", clear: { availableOnly: false } },
    ...f.types.map((t) => ({ k: t, label: TYPES[t], clear: { types: f.types.filter((x) => x !== t) } })),
    ...f.facilities.map((t) => ({ k: t, label: FACILITIES[t].label, clear: { facilities: f.facilities.filter((x) => x !== t) } })),
  ].filter(Boolean);

  return (
    <div className="container explore">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Explore parking" }]} />
      <div className="explore-head">
        <div>
          <h1 className="page-title">{q ? `Parking near “${q}”` : f.area ? `Parking in ${f.area}` : "Explore parking"}</h1>
          <p className="muted">{results.length} space{results.length === 1 ? "" : "s"} found in Lahore <DemoBadge>Demo listings</DemoBadge></p>
        </div>
        <form className="inline-search" onSubmit={search} role="search">
          <Icon name="Search" size={18} />
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search area, mall or street" aria-label="Search location" />
          <button className="btn sm">Search</button>
        </form>
      </div>

      <div className="toolbar">
        <button className="btn ghost sm filter-btn" onClick={() => setDrawer(true)}><Icon name="SlidersHorizontal" size={16} />Filters{n ? ` (${n})` : ""}</button>
        <SortSelect value={f.sort} onChange={(sort) => setF({ ...f, sort })} />
        <div className="seg sm view-toggle" role="group" aria-label="View">
          <button className="on" aria-pressed="true"><Icon name="LayoutGrid" size={16} />List</button>
          <button aria-pressed="false" onClick={() => nav(`/map?${params}`)}><Icon name="Map" size={16} />Map</button>
        </div>
      </div>

      <div className="explore-body list">
        <FilterPanel filters={f} onChange={setF} open={drawer} onClose={() => setDrawer(false)} resultCount={results.length} />
        <div className="results">
          {chips.length > 0 && (
            <div className="active-chips">
              {chips.map((c) => <button key={c.k} className="chip-btn on" onClick={() => setF({ ...f, ...c.clear })} aria-label={`Remove filter ${c.label}`}>{c.label}<Icon name="X" size={13} /></button>)}
            </div>
          )}
          {results.length === 0 ? (
            <Empty icon="SearchX" title="No parking matches your search"
              action={<button className="btn ghost" onClick={() => { setF({ ...BLANK_FILTERS }); setParams({}); }}>Clear search and filters</button>}>
              Try a nearby area, widen the price range or remove a facility.
            </Empty>
          ) : (
            <div className="grid-results">{results.map((s) => <ParkingCard key={s._id} space={s} />)}</div>
          )}
          <p className="muted xs center map-hint">Prefer to see where they are? <Link to={`/map?${params}`} className="accent-link">Open the parking map</Link></p>
        </div>
      </div>
    </div>
  );
}
