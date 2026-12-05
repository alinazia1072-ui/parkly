// Free interactive map: Leaflet + OpenStreetMap tiles, loaded from a CDN on first use (no API key).
// Only listings with saved coordinates get a marker; others are listed underneath.
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { money } from "../lib/format";

let loader;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    s.onload = () => resolve(window.L);
    s.onerror = () => { loader = null; reject(new Error("map failed")); };
    document.body.appendChild(s);
  });
  return loader;
}

export default function MapView({ spaces, selectedId, onSelect, height = 520, single = false, focus }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const [state, setState] = useState("loading");
  const located = spaces.filter((s) => typeof s.lat === "number" && typeof s.lng === "number");
  const missing = spaces.filter((s) => !located.includes(s));

  useEffect(() => {
    let alive = true;
    loadLeaflet().then((L) => {
      if (!alive || !el.current || map.current) return;
      map.current = L.map(el.current, { zoomControl: true, scrollWheelZoom: !single }).setView([31.5, 74.34], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      // keep tiles correct when the container is resized or un-hidden (mobile list/map switch)
      if ("ResizeObserver" in window) {
        const ro = new ResizeObserver(() => map.current?.invalidateSize());
        ro.observe(el.current);
        map.current.on("unload", () => ro.disconnect());
      }
      setState("ready");
    }).catch(() => alive && setState("failed"));
    return () => { alive = false; map.current?.remove(); map.current = null; };
  }, [single]);

  // markers
  useEffect(() => {
    if (state !== "ready") return;
    const L = window.L;
    layer.current.clearLayers();
    located.forEach((s) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="map-pin ${s._id === selectedId ? "sel" : ""} ${s.spotsLeft === 0 ? "full" : ""}">${money(s.pricePerHour)}</div>`,
        iconSize: [70, 30], iconAnchor: [35, 30],
      });
      L.marker([s.lat, s.lng], { icon, title: s.name, keyboard: true }).addTo(layer.current).on("click", () => onSelect?.(s._id));
    });
    if (located.length && !selectedId) map.current.fitBounds(located.map((s) => [s.lat, s.lng]), { padding: [40, 40], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, spaces, selectedId]);

  // follow selection
  useEffect(() => {
    if (state !== "ready") return;
    const s = located.find((x) => x._id === selectedId);
    if (s) map.current.flyTo([s.lat, s.lng], Math.max(map.current.getZoom(), 14), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, state]);

  // fly to a searched area
  useEffect(() => {
    if (state === "ready" && focus) map.current.flyTo([focus.lat, focus.lng], focus.zoom || 14, { duration: 0.8 });
  }, [focus, state]);

  return (
    <div className="map-wrap">
      <div ref={el} className="map-canvas" style={{ height }} role="region" aria-label="Map of parking spaces" />
      {state === "loading" && <div className="map-overlay"><Icon name="LoaderCircle" className="spin" /> Loading map…</div>}
      {state === "failed" && (
        <div className="map-overlay">
          <Icon name="MapPinOff" />
          <p>The map couldn’t load (offline or blocked). Listings are still shown in the list.</p>
        </div>
      )}
      {!single && missing.length > 0 && state === "ready" && (
        <p className="muted xs map-note">{missing.length} listing{missing.length > 1 ? "s have" : " has"} no saved coordinates and {missing.length > 1 ? "aren’t" : "isn’t"} pinned.</p>
      )}
    </div>
  );
}

export const osmSearchUrl = (s) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${s.address}, ${s.city}`)}`;
