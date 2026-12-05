// Single source of truth for the frontend demo.
// Everything (accounts, parking spaces, bookings, favourites, settings) is kept in
// React state and mirrored to localStorage so it survives a page refresh.
// No data is sent to or read from the Parkly backend.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createDemoDb, uid } from "../data/demoData";
import { read, write } from "../lib/store";

const KEY = "parkly_frontend_demo_v3";
const H = 3600000;
const Ctx = createContext(null);
export const useDemo = () => useContext(Ctx);

export const DEFAULT_PREFS = { booking: true, reminder: true, offers: false, email: true, sms: false };

export function DemoProvider({ children }) {
  const [db, setDb] = useState(() => read(KEY, null) || createDemoDb());
  useEffect(() => write(KEY, db), [db]);

  const me = db.users.find((u) => u.id === db.session) || null;
  const update = (fn) => setDb((d) => { const c = structuredClone(d); fn(c); return c; });
  const fail = (m) => { throw new Error(m); };

  const value = useMemo(() => {
    const spaceById = (id) => db.spaces.find((s) => s._id === id) || null;
    const join = (b) => ({ ...b, space: spaceById(b.space), customer: db.users.find((u) => u.id === b.user) || null });
    const favKey = me?.id || "guest";

    return {
      db, me,
      spaces: db.spaces.filter((s) => s.active !== false),
      allSpaces: db.spaces,
      spaceById,
      myBookings: me ? db.bookings.filter((b) => b.user === me.id).map(join).sort((a, b) => b.startsAt.localeCompare(a.startsAt)) : [],
      ownerSpaces: me ? db.spaces.filter((s) => s.owner === me.id) : [],
      ownerBookings: me ? db.bookings.filter((b) => spaceById(b.space)?.owner === me.id).map(join).sort((a, b) => b.startsAt.localeCompare(a.startsAt)) : [],
      favs: db.favs[favKey] || [],
      prefs: { ...DEFAULT_PREFS, ...(me ? db.prefs[me.id] : {}) },

      // ---- accounts
      login(email, password) {
        const u = db.users.find((x) => x.email === email.trim().toLowerCase() && x.password === password);
        if (!u) fail("Email or password is incorrect");
        update((d) => { d.session = u.id; });
        return u;
      },
      loginAs(id) { update((d) => { d.session = id; }); return db.users.find((u) => u.id === id); },
      signup({ name, email, phone, password, role }) {
        const e = email.trim().toLowerCase();
        if (db.users.some((u) => u.email === e)) fail("That email is already registered");
        const u = { id: uid(), name: name.trim(), email: e, phone, password, role, avatar: "", vehicle: {} };
        update((d) => { d.users.push(u); d.session = u.id; });
        return u;
      },
      logout() { update((d) => { d.session = null; }); },
      updateProfile(patch) {
        if (patch.email && db.users.some((u) => u.email === patch.email.toLowerCase() && u.id !== me.id)) fail("Another account already uses that email");
        update((d) => {
          const u = d.users.find((x) => x.id === me.id);
          Object.assign(u, patch, patch.email ? { email: patch.email.toLowerCase() } : {});
          if (patch.vehicle) u.vehicle = { ...me.vehicle, ...patch.vehicle };
        });
      },
      changePassword(current, next) {
        if (me.password !== current) fail("Current password is incorrect");
        if (next.length < 6) fail("New password needs at least 6 characters");
        update((d) => { d.users.find((x) => x.id === me.id).password = next; });
      },
      setPref(k, v) { update((d) => { d.prefs[me.id] = { ...DEFAULT_PREFS, ...d.prefs[me.id], [k]: v }; }); },

      // ---- favourites
      isFav: (id) => (db.favs[favKey] || []).includes(id),
      toggleFav(id) {
        const on = (db.favs[favKey] || []).includes(id);
        update((d) => { const l = d.favs[favKey] || []; d.favs[favKey] = on ? l.filter((x) => x !== id) : [...l, id]; });
        return !on;
      },

      // ---- bookings
      book({ spaceId, date, start, end, method }) {
        const s = spaceById(spaceId) || fail("Parking space not found");
        if (s.spotsLeft < 1) fail("This parking space is full");
        const startsAt = new Date(`${date}T${start}:00`);
        const endsAt = new Date(`${date}T${end}:00`);
        const hours = (endsAt - startsAt) / H;
        if (isNaN(hours) || hours < 1) fail("Choose at least 1 hour");
        const n = s.totalSpots - s.spotsLeft + 1;
        const b = {
          _id: uid(), user: me.id, space: s._id, spot: `B1 - ${String.fromCharCode(65 + (n % 4))}${String(n).padStart(2, "0")}`,
          startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(), amount: Math.round(hours * s.pricePerHour),
          status: "active", method, code: "PKY-" + uid().slice(0, 6).toUpperCase(), createdAt: new Date().toISOString(),
        };
        update((d) => { d.bookings.push(b); d.spaces.find((x) => x._id === s._id).spotsLeft -= 1; });
        return { ...b, space: s };
      },
      cancelBooking(id) {
        update((d) => {
          const b = d.bookings.find((x) => x._id === id);
          if (!b || b.status === "cancelled") return;
          b.status = "cancelled";
          const s = d.spaces.find((x) => x._id === b.space);
          if (s) s.spotsLeft = Math.min(s.totalSpots, s.spotsLeft + 1);
        });
      },
      extendBooking(id, hours = 1) {
        update((d) => {
          const b = d.bookings.find((x) => x._id === id);
          const s = d.spaces.find((x) => x._id === b.space);
          b.endsAt = new Date(new Date(b.endsAt).getTime() + hours * H).toISOString();
          b.amount += hours * (s?.pricePerHour || 0);
        });
      },

      // ---- owner listings
      saveSpace(data, id) {
        const clean = {
          name: data.name.trim(), address: data.address.trim(), area: data.area.trim() || "Other", city: data.city.trim() || "Lahore",
          pricePerHour: Number(data.pricePerHour), parkingType: data.parkingType, hours: data.hours.trim() || "24/7",
          facilities: data.facilities, description: data.description.trim(),
          lat: data.lat === "" ? null : Number(data.lat), lng: data.lng === "" ? null : Number(data.lng),
        };
        const total = Number(data.totalSpots);
        update((d) => {
          if (id) {
            const s = d.spaces.find((x) => x._id === id);
            const used = s.totalSpots - s.spotsLeft;
            Object.assign(s, clean, { totalSpots: total, spotsLeft: Math.max(0, total - used) });
          } else {
            d.spaces.push({ _id: uid(), ...clean, totalSpots: total, spotsLeft: total, rating: 0, reviews: 0, distanceKm: null, owner: me.id, active: true, createdAt: new Date().toISOString() });
          }
        });
      },
      deleteSpace(id) { update((d) => { d.spaces = d.spaces.filter((s) => s._id !== id); }); },
      setAvailability(id, n) { update((d) => { const s = d.spaces.find((x) => x._id === id); s.spotsLeft = Math.max(0, Math.min(s.totalSpots, n)); }); },
      toggleActive(id) { update((d) => { const s = d.spaces.find((x) => x._id === id); s.active = s.active === false; }); },

      resetDemo() { localStorage.removeItem(KEY); setDb(createDemoDb()); },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
