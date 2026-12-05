// SCREEN 8 — Profile & settings
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { Avatar } from "../components/Navbar";
import { Field, PasswordInput, Toggle } from "../components/Form";
import { DemoBadge, PageHead } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";

const VEHICLE_TYPES = ["Car", "SUV", "Motorbike", "Van", "Electric car"];
const PREFS = [
  ["booking", "Booking confirmations", "When a booking is made, extended or cancelled"],
  ["reminder", "Reservation reminders", "30 minutes before a booking starts and ends"],
  ["offers", "Offers & new spaces", "Discounts and new parking near you"],
  ["email", "Email notifications", "Send the above by email"],
  ["sms", "SMS notifications", "Send reminders by text message"],
];
const SECTIONS = [["profile", "Profile", "UserRound"], ["vehicle", "Vehicle", "Car"], ["security", "Password", "KeyRound"], ["notifications", "Notifications", "Bell"], ["account", "Account", "Settings"]];

// Shrink the chosen picture so it fits comfortably in localStorage.
function resizeImage(file, size = 160) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function ProfileSettings() {
  const demo = useDemo();
  const { me, prefs } = demo;
  const { toast, confirm, theme, setTheme } = useUI();
  const nav = useNavigate();
  const fileRef = useRef(null);
  const isDriver = me.role !== "owner";

  const [edit, setEdit] = useState(false);
  const [p, setP] = useState({ name: me.name, email: me.email, phone: me.phone || "" });
  const [pErr, setPErr] = useState({});
  const [v, setV] = useState({ plate: "", type: "Car", make: "", color: "", ...me.vehicle });
  const [vErr, setVErr] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState({});

  const saveProfile = (e) => {
    e.preventDefault();
    const er = {};
    if (p.name.trim().length < 2) er.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(p.email)) er.email = "Enter a valid email";
    if (p.phone && !/^(\+92|0)3\d{9}$/.test(p.phone.replace(/[\s-]/g, ""))) er.phone = "e.g. 0300 1234567";
    setPErr(er);
    if (Object.keys(er).length) return;
    try { demo.updateProfile({ name: p.name.trim(), email: p.email.trim(), phone: p.phone }); setEdit(false); toast("Profile updated"); }
    catch (err) { setPErr({ email: err.message }); }
  };
  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Choose an image file", "error");
    if (file.size > 5 * 1024 * 1024) return toast("Choose an image under 5 MB", "error");
    try { demo.updateProfile({ avatar: await resizeImage(file) }); toast("Profile picture updated"); }
    catch { toast("That image couldn’t be read", "error"); }
  };
  const saveVehicle = (e) => {
    e.preventDefault();
    const plate = v.plate.trim().toUpperCase();
    if (plate && !/^[A-Z]{2,4}[- ]?\d{1,4}$/.test(plate)) return setVErr("Use a format like LEA-2391");
    setVErr("");
    demo.updateProfile({ vehicle: { ...v, plate } });
    toast("Vehicle details saved");
  };
  const savePassword = (e) => {
    e.preventDefault();
    const er = {};
    if (!pw.current) er.current = "Enter your current password";
    if (pw.next.length < 6) er.next = "At least 6 characters";
    if (pw.confirm !== pw.next) er.confirm = "Passwords don’t match";
    setPwErr(er);
    if (Object.keys(er).length) return;
    try { demo.changePassword(pw.current, pw.next); setPw({ current: "", next: "", confirm: "" }); toast("Password changed"); }
    catch (err) { setPwErr({ current: err.message }); }
  };

  return (
    <div className="dash-page settings-page">
      <PageHead title="Profile & settings" sub="Manage your details, vehicle, password and notifications." actions={<DemoBadge>Saved in this browser</DemoBadge>} />

      <nav className="settings-nav" aria-label="Settings sections">
        {SECTIONS.filter(([id]) => isDriver || id !== "vehicle").map(([id, l, icon]) => <a key={id} href={`#${id}`}><Icon name={icon} size={16} />{l}</a>)}
      </nav>

      <div className="settings-body">
        <section className="profile-hero" id="profile">
          <div className="avatar-edit">
            <Avatar user={me} size="xl" />
            <button className="avatar-btn" onClick={() => fileRef.current.click()} aria-label="Change profile picture"><Icon name="Camera" size={16} /></button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          </div>
          <div className="grow">
            <h2>{me.name}</h2>
            <p className="dim">{me.email}</p>
            <span className="role-chip"><Icon name={isDriver ? "Car" : "SquareParking"} size={14} />{isDriver ? "Customer" : "Parking owner"}</span>
          </div>
          <div className="row gap-sm wrap">
            {me.avatar && <button className="btn ghost light sm" onClick={() => { demo.updateProfile({ avatar: "" }); toast("Picture removed", "info"); }}>Remove photo</button>}
            {!edit && <button className="btn light-btn sm" onClick={() => { setP({ name: me.name, email: me.email, phone: me.phone || "" }); setEdit(true); }}><Icon name="Pencil" size={15} />Edit profile</button>}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Personal information</h2></div>
          {edit ? (
            <form className="form" onSubmit={saveProfile} noValidate>
              <div className="two">
                <Field label="Full name" error={pErr.name}><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} autoFocus /></Field>
                <Field label="Email" error={pErr.email}><input type="email" value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></Field>
                <Field label="Phone number" error={pErr.phone}><input type="tel" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} placeholder="0300 1234567" /></Field>
                <Field label="Account role" hint="Role can’t be changed."><input value={isDriver ? "Customer" : "Parking owner"} disabled /></Field>
              </div>
              <div className="row gap-sm"><button className="btn">Save changes</button><button type="button" className="btn ghost" onClick={() => { setEdit(false); setPErr({}); }}>Cancel</button></div>
            </form>
          ) : (
            <dl className="info-list">
              <div><dt>Full name</dt><dd>{me.name}</dd></div>
              <div><dt>Email</dt><dd>{me.email}</dd></div>
              <div><dt>Phone number</dt><dd>{me.phone || <span className="muted">Not added</span>}</dd></div>
              <div><dt>Account role</dt><dd>{isDriver ? "Customer" : "Parking owner"}</dd></div>
            </dl>
          )}
        </section>

        {isDriver && (
          <section className="panel" id="vehicle">
            <div className="panel-head"><h2>Vehicle details</h2></div>
            <div className="vehicle-card">
              <Icon name={v.type === "Motorbike" ? "Bike" : "CarFront"} size={38} />
              <div><span className="plate">{(v.plate || "NO PLATE").toUpperCase()}</span><p>{[v.color, v.make].filter(Boolean).join(" ") || "Add your vehicle"} · {v.type}</p></div>
            </div>
            <form className="form" onSubmit={saveVehicle} noValidate>
              <div className="two">
                <Field label="Registration number" error={vErr}><input value={v.plate} onChange={(e) => setV({ ...v, plate: e.target.value.toUpperCase() })} placeholder="LEA-2391" /></Field>
                <Field label="Vehicle type"><select value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })}>{VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
                <Field label="Make & model"><input value={v.make} onChange={(e) => setV({ ...v, make: e.target.value })} placeholder="Honda Civic" /></Field>
                <Field label="Colour"><input value={v.color} onChange={(e) => setV({ ...v, color: e.target.value })} placeholder="White" /></Field>
              </div>
              <div><button className="btn">Save vehicle</button></div>
            </form>
          </section>
        )}

        <section className="panel" id="security">
          <div className="panel-head"><h2>Change password</h2></div>
          <form className="form" onSubmit={savePassword} noValidate>
            <div className="field"><label htmlFor="cur">Current password</label><PasswordInput id="cur" value={pw.current} invalid={!!pwErr.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />{pwErr.current && <em>{pwErr.current}</em>}</div>
            <div className="two">
              <div className="field"><label htmlFor="np">New password</label><PasswordInput id="np" autoComplete="new-password" value={pw.next} invalid={!!pwErr.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />{pwErr.next && <em>{pwErr.next}</em>}</div>
              <div className="field"><label htmlFor="np2">Confirm new password</label><PasswordInput id="np2" autoComplete="new-password" value={pw.confirm} invalid={!!pwErr.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />{pwErr.confirm && <em>{pwErr.confirm}</em>}</div>
            </div>
            <div><button className="btn">Update password</button></div>
          </form>
        </section>

        <section className="panel" id="notifications">
          <div className="panel-head"><h2>Notification preferences</h2></div>
          {PREFS.map(([key, label, hint]) => (
            <div key={key} className="pref">
              <div><b>{label}</b><p className="muted small">{hint}</p></div>
              <Toggle on={!!prefs[key]} label={label} onChange={(val) => { demo.setPref(key, val); toast(`${label} ${val ? "on" : "off"}`, "info"); }} />
            </div>
          ))}
        </section>

        <section className="panel" id="account">
          <div className="panel-head"><h2>Account settings</h2></div>
          <div className="pref">
            <div><b>Appearance</b><p className="muted small">Choose light or dark mode</p></div>
            <div className="seg sm">
              <button className={theme === "light" ? "on" : ""} onClick={() => setTheme("light")}><Icon name="Sun" size={15} />Light</button>
              <button className={theme === "dark" ? "on" : ""} onClick={() => setTheme("dark")}><Icon name="Moon" size={15} />Dark</button>
            </div>
          </div>
          <div className="pref">
            <div><b>Reset demo data</b><p className="muted small">Restore the original sample spaces, bookings and accounts</p></div>
            <button className="btn ghost sm danger-text" onClick={async () => {
              if (await confirm({ title: "Reset all demo data?", body: "Your changes, new accounts and bookings in this browser will be removed.", confirmText: "Reset", danger: true })) { demo.resetDemo(); toast("Demo data reset", "info"); nav("/"); }
            }}><Icon name="RotateCcw" size={15} />Reset</button>
          </div>
          <div className="pref">
            <div><b>Log out</b><p className="muted small">Sign out of Parkly on this device</p></div>
            <button className="btn ghost sm" onClick={async () => { if (await confirm({ title: "Log out?", confirmText: "Log out", icon: "LogOut" })) { demo.logout(); nav("/"); } }}><Icon name="LogOut" size={15} />Log out</button>
          </div>
        </section>
      </div>
    </div>
  );
}
