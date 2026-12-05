import { useState } from "react";
import Icon from "./Icon";
import { Field } from "./Form";
import { Modal } from "./UI";
import { AREAS } from "../data/demoData";
import { FACILITIES, TYPES } from "../lib/format";

const EMPTY = { name: "", address: "", area: "Gulberg", city: "Lahore", pricePerHour: "", totalSpots: "", parkingType: "covered", hours: "24/7", description: "", facilities: [], lat: "", lng: "" };

// Add / edit parking listing (owner). Saved to the demo store only.
export default function SpaceFormModal({ space, onSave, onClose }) {
  const [f, setF] = useState(space ? { ...EMPTY, ...space, lat: space.lat ?? "", lng: space.lng ?? "" } : EMPTY);
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const v = {};
    if (f.name.trim().length < 3) v.name = "At least 3 characters";
    if (f.address.trim().length < 5) v.address = "Enter the street address";
    if (!(Number(f.pricePerHour) > 0)) v.pricePerHour = "Enter a price above 0";
    if (!(Number(f.totalSpots) >= 1)) v.totalSpots = "At least 1 spot";
    const hasLat = f.lat !== "", hasLng = f.lng !== "";
    if (hasLat !== hasLng || (hasLat && (isNaN(f.lat) || isNaN(f.lng) || Math.abs(f.lat) > 90 || Math.abs(f.lng) > 180))) v.lat = "Enter both latitude and longitude, or leave both empty";
    setErrs(v);
    if (!Object.keys(v).length) onSave(f);
  };

  return (
    <Modal title={space ? `Edit ${space.name}` : "Add parking space"} onClose={onClose} wide>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Space name" error={errs.name}><input value={f.name} onChange={set("name")} placeholder="e.g. Liberty Market Parking" autoFocus /></Field>
        <div className="two">
          <Field label="Street address" error={errs.address}><input value={f.address} onChange={set("address")} placeholder="Noor Jehan Road, Gulberg III" /></Field>
          <Field label="Area">
            <select value={f.area} onChange={set("area")}>{[...AREAS.map((a) => a.name), "Other"].map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
        </div>
        <div className="three">
          <Field label="Price per hour (Rs)" error={errs.pricePerHour}><input type="number" min="1" value={f.pricePerHour} onChange={set("pricePerHour")} /></Field>
          <Field label="Total spots" error={errs.totalSpots}><input type="number" min="1" value={f.totalSpots} onChange={set("totalSpots")} /></Field>
          <Field label="Opening hours"><input value={f.hours} onChange={set("hours")} placeholder="24/7" /></Field>
        </div>
        <div className="field">
          <span>Parking type</span>
          <div className="seg sm">{Object.entries(TYPES).map(([k, l]) => <button type="button" key={k} className={f.parkingType === k ? "on" : ""} onClick={() => setF({ ...f, parkingType: k })}>{l}</button>)}</div>
        </div>
        <div className="field">
          <span>Facilities</span>
          <div className="facility-picker">
            {Object.entries(FACILITIES).map(([k, x]) => {
              const on = f.facilities.includes(k);
              return (
                <button type="button" key={k} className={`facility-tile pick ${on ? "on" : ""}`} aria-pressed={on}
                  onClick={() => setF({ ...f, facilities: on ? f.facilities.filter((y) => y !== k) : [...f.facilities, k] })}>
                  <Icon name={x.icon} size={18} />{x.label}{on && <Icon name="Check" size={16} className="tick" />}
                </button>
              );
            })}
          </div>
        </div>
        <Field label="Description"><textarea rows="3" value={f.description} onChange={set("description")} placeholder="Entrance, levels, height limit, how to find you…" /></Field>
        <div className="two">
          <Field label="Latitude (optional)" error={errs.lat}><input inputMode="decimal" value={f.lat} onChange={set("lat")} placeholder="31.5106" /></Field>
          <Field label="Longitude (optional)" hint="Adds a pin on the parking map."><input inputMode="decimal" value={f.lng} onChange={set("lng")} placeholder="74.3414" /></Field>
        </div>
        <div className="modal-actions end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">{space ? "Save changes" : "Add parking space"}</button>
        </div>
      </form>
    </Modal>
  );
}
