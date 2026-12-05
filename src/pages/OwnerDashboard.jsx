// SCREEN 7 — Parking owner dashboard (tabs: overview, listings, reservations, analytics)
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import ParkingArt from "../components/ParkingArt";
import SpaceFormModal from "../components/SpaceFormModal";
import { BarChart, Donut, HBars } from "../components/Charts";
import { BookingModal } from "../components/BookingBits";
import { Availability, Empty, PageHead, StatisticsCard, StatusPill, Table } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { TYPES, bookingState, fmtDate, fmtTime, money, monthBuckets, monthKey } from "../lib/format";

const TABS = [["overview", "Overview", "LayoutDashboard"], ["listings", "Listings", "SquareParking"], ["reservations", "Reservations", "ClipboardList"], ["analytics", "Analytics", "ChartColumn"]];
const k = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v);

export default function OwnerDashboard() {
  const demo = useDemo();
  const { me, ownerSpaces: spaces } = demo;
  const { toast, confirm } = useUI();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "overview";
  const setTab = (t) => setParams({ tab: t });
  const [form, setForm] = useState(null); // null | "new" | space
  const [open, setOpen] = useState(null);

  const bookings = demo.ownerBookings.map((b) => ({ ...b, st: bookingState(b) }));
  const paid = bookings.filter((b) => b.st !== "cancelled");
  const monthly = monthBuckets(6);
  paid.forEach((b) => { const m = monthly.find((x) => x.key === monthKey(b.startsAt)); if (m) m.value += b.amount; });
  const thisMonth = monthly[5].value, lastMonth = monthly[4].value;
  const change = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;
  const active = spaces.filter((s) => s.active !== false && s.spotsLeft > 0).length;
  const perSpace = spaces.map((s) => {
    const bs = bookings.filter((b) => b.space?._id === s._id);
    const ok = bs.filter((b) => b.st !== "cancelled");
    return { ...s, count: bs.length, revenue: ok.reduce((n, b) => n + b.amount, 0), occupancy: Math.round(((s.totalSpots - s.spotsLeft) / s.totalSpots) * 100) };
  });

  const save = (data) => {
    demo.saveSpace(data, form === "new" ? null : form._id);
    toast(form === "new" ? "Parking space added" : "Changes saved");
    setForm(null);
    if (tab !== "listings") setTab("listings");
  };
  const remove = async (s) => {
    if (await confirm({ title: `Delete ${s.name}?`, body: "Drivers will no longer see or book it. Past reservations stay in your history.", confirmText: "Delete listing", danger: true })) {
      demo.deleteSpace(s._id); toast("Listing deleted");
    }
  };

  const resColumns = [
    { key: "code", label: "ID", render: (b) => <span className="mono">{b.code}</span> },
    { key: "c", label: "Customer", render: (b) => <span className="row gap-xs"><span className="avatar xs">{b.customer?.name?.[0]}</span>{b.customer?.name || "—"}</span> },
    { key: "v", label: "Vehicle", render: (b) => b.customer?.vehicle?.plate || "—" },
    { key: "s", label: "Parking", render: (b) => b.space?.name || "Removed" },
    { key: "d", label: "Date", render: (b) => fmtDate(b.startsAt) },
    { key: "t", label: "Time", render: (b) => `${fmtTime(b.startsAt)} – ${fmtTime(b.endsAt)}` },
    { key: "a", label: "Amount", render: (b) => <b>{money(b.amount)}</b> },
    { key: "st", label: "Status", render: (b) => <StatusPill state={b.st} /> },
  ];

  return (
    <div className="dash-page">
      <PageHead title={`Welcome, ${me.name.split(" ")[0]}`} sub="Manage your parking spaces and see how they’re performing."
        actions={<button className="btn" onClick={() => setForm("new")}><Icon name="Plus" size={18} />Add parking</button>} />

      <div className="tabs big" role="tablist">
        {TABS.map(([id, label, icon]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}><Icon name={icon} size={16} />{label}</button>)}
      </div>

      {(tab === "overview" || tab === "analytics") && (
        <div className="stats-grid four">
          <StatisticsCard icon="SquareParking" label="Total parking spaces" value={spaces.length} />
          <StatisticsCard icon="CircleCheck" label="Active listings" value={active} hint="Live with free spots" tone="green" />
          <StatisticsCard icon="ClipboardList" label="Total reservations" value={bookings.length} tone="coral" />
          <StatisticsCard icon="Wallet" label="Earnings this month" value={money(thisMonth)} hint={change == null ? "No sales last month" : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs last month`} tone="amber" />
        </div>
      )}

      {tab === "overview" && (
        <>
          <div className="dash-grid">
            <section className="panel">
              <div className="panel-head"><h2>Monthly earnings</h2><span className="muted xs">Last 6 months · Rs</span></div>
              <BarChart data={monthly} format={k} />
            </section>
            <section className="panel">
              <div className="panel-head"><h2>Availability now</h2><button className="link-btn small" onClick={() => setTab("listings")}>Manage</button></div>
              <div className="avail-list">
                {spaces.slice(0, 5).map((s) => (
                  <div key={s._id} className="avail-row">
                    <div className="row between small"><b className="ellipsis">{s.name}</b><Availability space={s} /></div>
                    <div className="hbar-track"><i style={{ width: `${100 - (s.spotsLeft / s.totalSpots) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <section className="panel">
            <div className="panel-head"><h2>Latest reservations</h2><button className="link-btn small" onClick={() => setTab("reservations")}>See all</button></div>
            <Table rows={bookings.slice(0, 6)} columns={resColumns} onRowClick={setOpen} empty="No reservations yet." />
          </section>
        </>
      )}

      {tab === "listings" && (
        spaces.length === 0 ? (
          <Empty icon="SquareParking" title="Add your first parking space" action={<button className="btn" onClick={() => setForm("new")}>Add parking</button>}>Set the price and number of bays. Drivers can book straight away.</Empty>
        ) : (
          <div className="owner-cards">
            {perSpace.map((s) => (
              <article key={s._id} className={`owner-card ${s.active === false ? "paused" : ""}`}>
                <div className="oc-img">
                  <ParkingArt seed={s._id} />
                  <span className={`pill ${s.active === false ? "completed" : s.spotsLeft ? "ongoing" : "cancelled"}`}>{s.active === false ? "Paused" : s.spotsLeft ? "Active" : "Full"}</span>
                </div>
                <div className="oc-body">
                  <h3 className="ellipsis">{s.name}</h3>
                  <p className="muted xs ellipsis">{s.address} · {TYPES[s.parkingType]}</p>
                  <div className="oc-stats">
                    <div><b>{money(s.pricePerHour)}</b><span>per hour</span></div>
                    <div><b>{s.count}</b><span>bookings</span></div>
                    <div><b>{money(s.revenue)}</b><span>earned</span></div>
                  </div>
                  <div className="field">
                    <div className="row between xs"><span>Free spots</span><Availability space={s} /></div>
                    <div className="stepper-input">
                      <button className="icon-btn" aria-label="One fewer free spot" onClick={() => demo.setAvailability(s._id, s.spotsLeft - 1)} disabled={s.spotsLeft === 0}><Icon name="Minus" size={16} /></button>
                      <input type="range" min="0" max={s.totalSpots} value={s.spotsLeft} aria-label={`Free spots at ${s.name}`} onChange={(e) => demo.setAvailability(s._id, Number(e.target.value))} />
                      <button className="icon-btn" aria-label="One more free spot" onClick={() => demo.setAvailability(s._id, s.spotsLeft + 1)} disabled={s.spotsLeft === s.totalSpots}><Icon name="Plus" size={16} /></button>
                    </div>
                  </div>
                  <div className="oc-actions">
                    <button className="btn ghost sm" onClick={() => setForm(s)}><Icon name="Pencil" size={15} />Edit</button>
                    <button className="btn ghost sm" onClick={() => { demo.toggleActive(s._id); toast(s.active === false ? "Listing is live again" : "Listing paused — hidden from drivers", "info"); }}>
                      <Icon name={s.active === false ? "Play" : "Pause"} size={15} />{s.active === false ? "Resume" : "Pause"}
                    </button>
                    <button className="icon-btn danger-text" onClick={() => remove(s)} aria-label={`Delete ${s.name}`}><Icon name="Trash2" size={17} /></button>
                  </div>
                </div>
              </article>
            ))}
            <button className="owner-card add-card" onClick={() => setForm("new")}><Icon name="CirclePlus" size={30} /><b>Add parking space</b><span className="muted small">List another lot or basement</span></button>
          </div>
        )
      )}

      {tab === "reservations" && <ReservationsTab bookings={bookings} spaces={spaces} columns={resColumns} onOpen={setOpen} />}

      {tab === "analytics" && (
        <>
          <section className="panel">
            <div className="panel-head"><h2>Earnings trend</h2><span className="muted xs">Rs per month, cancellations excluded</span></div>
            <BarChart data={monthly} format={k} height={240} />
          </section>
          <div className="dash-grid">
            <section className="panel"><div className="panel-head"><h2>Revenue by space</h2></div><HBars data={perSpace.map((s) => ({ label: s.name, value: s.revenue }))} format={money} /></section>
            <section className="panel"><div className="panel-head"><h2>Reservation status</h2></div>
              <Donut label="Reservations by status" parts={[
                { label: "Upcoming", value: bookings.filter((b) => b.st === "upcoming" || b.st === "ongoing").length, color: "var(--coral)" },
                { label: "Completed", value: bookings.filter((b) => b.st === "completed").length, color: "var(--navy-2)" },
                { label: "Cancelled", value: bookings.filter((b) => b.st === "cancelled").length, color: "var(--grey-chart)" },
              ]} />
            </section>
          </div>
          <section className="panel"><div className="panel-head"><h2>Current occupancy</h2><span className="muted xs">Share of bays in use</span></div><HBars data={perSpace.map((s) => ({ label: s.name, value: s.occupancy }))} format={(v) => `${v}%`} /></section>
        </>
      )}

      {form && <SpaceFormModal space={form === "new" ? null : form} onSave={save} onClose={() => setForm(null)} />}
      {open && <BookingModal b={open} owner onClose={() => setOpen(null)} />}
    </div>
  );
}

function ReservationsTab({ bookings, spaces, columns, onOpen }) {
  const [filter, setFilter] = useState("all");
  const [space, setSpace] = useState("");
  const [q, setQ] = useState("");
  const rows = bookings.filter((b) =>
    (filter === "all" || (filter === "upcoming" ? ["upcoming", "ongoing"].includes(b.st) : b.st === filter)) &&
    (!space || b.space?._id === space) && (!q || `${b.customer?.name} ${b.code} ${b.customer?.vehicle?.plate}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <section className="panel">
      <div className="toolbar">
        <div className="tabs flat">
          {[["all", "All"], ["upcoming", "Upcoming"], ["completed", "Completed"], ["cancelled", "Cancelled"]].map(([id, l]) => <button key={id} className={filter === id ? "on" : ""} onClick={() => setFilter(id)}>{l}</button>)}
        </div>
        <div className="row gap-sm wrap push">
          <select value={space} onChange={(e) => setSpace(e.target.value)} aria-label="Filter by parking space" className="auto">
            <option value="">All spaces</option>{spaces.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <input type="search" className="auto" placeholder="Customer, ID or plate" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search reservations" />
        </div>
      </div>
      <p className="muted xs">{rows.length} reservation{rows.length === 1 ? "" : "s"} · Bookings are confirmed instantly, so there’s nothing to approve.</p>
      <Table rows={rows} columns={columns} onRowClick={onOpen} empty="No reservations match these filters." />
    </section>
  );
}
