// SCREEN 3 — Interactive parking map (Leaflet + OpenStreetMap, no API key)
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import MapView from "../components/MapView";
import ParkingArt from "../components/ParkingArt";
import { FavButton, Rating } from "../components/ParkingCard";
import { BLANK_FILTERS, SortSelect, applyFilters } from "../components/FilterPanel";
import { Availability, Empty } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { AREAS } from "../data/demoData";
import { FACILITIES, TYPES, money } from "../lib/format";
import { rememberSearch } from "./Explore";

export default function MapPage() {
  const { spaces } = useDemo();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get("q") || "");
  const [f, setF] = useState({ ...BLANK_FILTERS, area: params.get("area") || "" });
  const [selected, setSelected] = useState(null);
  const [focus, setFocus] = useState(null);
  const [panel, setPanel] = useState("list"); // mobile: list | map
  const listRef = useRef(null);

  useEffect(() => rememberSearch(params), [params]);
  const q = params.get("q") || "";
  const results = useMemo(() => applyFilters(spaces, q, f), [spaces, q, f]);
  const sel = results.find((s) => s._id === selected) || null;

  const pickArea = (a) => {
    setF({ ...f, area: f.area === a.name ? "" : a.name });
    setFocus(f.area === a.name ? { lat: 31.5, lng: 74.34, zoom: 12 } : { lat: a.lat, lng: a.lng, zoom: 14 });
    setSelected(null);
  };
  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams(params);
    term ? p.set("q", term) : p.delete("q");
    setParams(p);
    const area = AREAS.find((a) => a.name.toLowerCase().includes(term.toLowerCase()) && term);
    if (area) setFocus({ lat: area.lat, lng: area.lng, zoom: 14 });
    setSelected(null);
  };
  const choose = (id, fromMap) => {
    setSelected(id);
    if (fromMap) listRef.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="map-page">
      <div className="map-side">
        <div className="map-side-head">
          <div className="row between">
            <h1 className="page-title sm">Parking map</h1>
            <Link to={`/explore?${params}`} className="btn ghost sm"><Icon name="LayoutGrid" size={16} />List view</Link>
          </div>
          <form className="inline-search full" onSubmit={search} role="search">
            <Icon name="Search" size={18} />
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search a location, e.g. Gulberg" aria-label="Search location" />
            <button className="btn sm">Go</button>
          </form>
          <div className="chips scroll-x" aria-label="Areas">
            {AREAS.map((a) => <button key={a.name} className={`chip-btn ${f.area === a.name ? "on" : ""}`} onClick={() => pickArea(a)}>{a.name}</button>)}
          </div>
          <div className="row between gap-sm wrap">
            <span className="muted small">{results.length} space{results.length === 1 ? "" : "s"}</span>
            <SortSelect value={f.sort} onChange={(sort) => setF({ ...f, sort })} />
          </div>
          <div className="seg sm mobile-only map-switch">
            <button className={panel === "list" ? "on" : ""} onClick={() => setPanel("list")}><Icon name="List" size={16} />List</button>
            <button className={panel === "map" ? "on" : ""} onClick={() => setPanel("map")}><Icon name="Map" size={16} />Map</button>
          </div>
        </div>
        <div className={`map-list ${panel === "map" ? "hide-mobile" : ""}`} ref={listRef}>
          {results.length === 0 && <Empty icon="MapPinOff" title="No spaces here" action={<button className="btn ghost sm" onClick={() => { setF({ ...BLANK_FILTERS }); setParams({}); setTerm(""); }}>Clear search</button>}>Try another area.</Empty>}
          {results.map((s) => (
            <button key={s._id} data-id={s._id} className={`map-item ${s._id === selected ? "on" : ""}`}
              onClick={() => { choose(s._id); setPanel("map"); }} onMouseEnter={() => setSelected(s._id)}>
              <span className="mi-img"><ParkingArt seed={s._id} /></span>
              <span className="mi-body">
                <b className="ellipsis">{s.name}</b>
                <span className="muted xs ellipsis">{s.address}</span>
                <span className="row between"><Availability space={s} /><strong>{money(s.pricePerHour)}<span className="muted xs">/hr</span></strong></span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={`map-main ${panel === "list" ? "hide-mobile" : ""}`}>
        <MapView spaces={results} selectedId={selected} onSelect={(id) => choose(id, true)} focus={focus} height="100%" />
        {sel && (
          <div className="map-detail" role="dialog" aria-label={sel.name}>
            <button className="icon-btn close-x" onClick={() => setSelected(null)} aria-label="Close details"><Icon name="X" size={18} /></button>
            <div className="md-img"><ParkingArt seed={sel._id} /><FavButton id={sel._id} /></div>
            <div className="md-body">
              <div className="row between gap-sm"><span className="type-chip static">{TYPES[sel.parkingType]}</span><Rating space={sel} /></div>
              <h3>{sel.name}</h3>
              <p className="muted small row gap-xs"><Icon name="MapPin" size={14} />{sel.address}</p>
              <div className="facility-row">{sel.facilities.slice(0, 4).map((x) => FACILITIES[x] && <span key={x} className="facility"><Icon name={FACILITIES[x].icon} size={13} />{FACILITIES[x].label}</span>)}</div>
              <div className="row between"><Availability space={sel} /><span className="muted xs">{sel.hours}</span></div>
              <div className="space-foot">
                <p><strong>{money(sel.pricePerHour)}</strong><span className="muted small"> /hr</span></p>
                <div className="row gap-xs">
                  <Link to={`/parking/${sel._id}`} className="btn ghost sm">Details</Link>
                  <button className="btn sm" disabled={!sel.spotsLeft} onClick={() => nav(`/parking/${sel._id}#book`)}>{sel.spotsLeft ? "Book now" : "Full"}</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
