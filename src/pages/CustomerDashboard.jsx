// SCREEN 6 — Customer dashboard
import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ParkingCard from "../components/ParkingCard";
import { BarChart } from "../components/Charts";
import { ActiveBooking, BookingModal, BookingRow } from "../components/BookingBits";
import { Empty, PageHead, StatisticsCard, StatusPill, Table } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { bookingState, fmtDate, fmtTime, money, monthBuckets, monthKey } from "../lib/format";

const TABS = [["all", "All"], ["upcoming", "Upcoming"], ["completed", "Completed"], ["cancelled", "Cancelled"]];

export default function CustomerDashboard() {
  const { me, myBookings, spaces, favs, cancelBooking, extendBooking } = useDemo();
  const { confirm, toast } = useUI();
  const [open, setOpen] = useState(null);
  const [tab, setTab] = useState("all");

  const list = myBookings.map((b) => ({ ...b, st: bookingState(b) }));
  const is = (b, t) => (t === "upcoming" ? ["upcoming", "ongoing"].includes(b.st) : b.st === t);
  const count = (t) => list.filter((b) => is(b, t)).length;
  const spent = list.filter((b) => b.st !== "cancelled").reduce((n, b) => n + b.amount, 0);
  const next = list.filter((b) => is(b, "upcoming")).sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const history = tab === "all" ? list : list.filter((b) => is(b, tab));
  const favSpaces = spaces.filter((s) => favs.includes(s._id));
  const months = monthBuckets(6);
  list.filter((b) => b.st !== "cancelled").forEach((b) => { const m = months.find((x) => x.key === monthKey(b.startsAt)); if (m) m.value += 1; });

  const onCancel = async (b) => {
    if (!(await confirm({ title: "Cancel this booking?", body: `${b.space?.name} on ${fmtDate(b.startsAt)}. Your spot will be released.`, confirmText: "Cancel booking", cancelText: "Keep it", danger: true }))) return;
    cancelBooking(b._id); setOpen(null); toast("Booking cancelled");
  };
  const onExtend = async (b) => {
    if (!(await confirm({ title: "Extend by 1 hour?", body: `Adds ${money(b.space?.pricePerHour)} to your total.`, confirmText: "Extend", cancelText: "Not now", icon: "Clock" }))) return;
    extendBooking(b._id, 1); setOpen(null); toast("Booking extended by 1 hour");
  };
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="dash-page">
      <PageHead
        title={<>{greet}, {me.name.split(" ")[0]} <span className="wave" aria-hidden="true">👋</span></>}
        sub={next ? `Your next booking is ${fmtDate(next.startsAt, { weekday: "long", day: "numeric", month: "short" })} at ${fmtTime(next.startsAt)}.` : "You have no upcoming bookings."}
        actions={<Link to="/explore" className="btn"><Icon name="Plus" size={18} />New booking</Link>} />

      <div className="stats-grid">
        <StatisticsCard icon="CalendarDays" label="Total bookings" value={list.length} />
        <StatisticsCard icon="CalendarClock" label="Upcoming" value={count("upcoming")} tone="coral" />
        <StatisticsCard icon="CircleCheck" label="Completed" value={count("completed")} tone="green" />
        <StatisticsCard icon="CalendarX" label="Cancelled" value={count("cancelled")} tone="grey" />
        <StatisticsCard icon="Wallet" label="Total spent" value={money(spent)} hint="Excludes cancellations" tone="amber" />
      </div>

      {next ? <ActiveBooking b={next} onCancel={onCancel} onExtend={onExtend} onOpen={setOpen} /> : (
        <Empty icon="CalendarPlus" title="No upcoming bookings" action={<Link to="/explore" className="btn">Find parking</Link>}>Book a spot and it will appear here with your pass and a live countdown.</Empty>
      )}

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head"><h2>Recent reservations</h2><span className="muted xs">Latest 4</span></div>
          {list.length ? <div className="rows">{list.slice(0, 4).map((b) => <BookingRow key={b._id} b={b} onOpen={setOpen} />)}</div> : <p className="muted">No reservations yet.</p>}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Parking activity</h2><span className="muted xs">Bookings per month</span></div>
          <BarChart data={months} />
        </section>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Favourite parking</h2><Link to="/explore" className="link-btn small">Find more</Link></div>
        {favSpaces.length ? <div className="grid-results">{favSpaces.map((s) => <ParkingCard key={s._id} space={s} />)}</div>
          : <Empty icon="Heart" title="No favourites yet">Tap the heart on any parking space to save it here.</Empty>}
      </section>

      <section className="panel" id="history">
        <div className="panel-head"><h2>Booking history</h2></div>
        <div className="tabs">
          {TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}<span className="count">{k === "all" ? list.length : count(k)}</span></button>)}
        </div>
        <Table rows={history} onRowClick={setOpen} empty="No bookings in this category."
          columns={[
            { key: "code", label: "ID", render: (b) => <span className="mono">{b.code}</span> },
            { key: "space", label: "Parking", render: (b) => b.space?.name || "Removed space" },
            { key: "date", label: "Date", render: (b) => fmtDate(b.startsAt) },
            { key: "time", label: "Time", render: (b) => `${fmtTime(b.startsAt)} – ${fmtTime(b.endsAt)}` },
            { key: "amount", label: "Amount", render: (b) => <b>{money(b.amount)}</b> },
            { key: "st", label: "Status", render: (b) => <StatusPill state={b.st} /> },
          ]} />
      </section>

      {open && <BookingModal b={open} onClose={() => setOpen(null)} onCancel={onCancel} onExtend={onExtend} />}
    </div>
  );
}
