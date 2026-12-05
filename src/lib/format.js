export const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-PK")}`;
export const fmtDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) => new Date(d).toLocaleDateString("en-GB", opts);
export const fmtTime = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const hoursBetween = (start, end) => {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return (eh * 60 + em - (sh * 60 + sm)) / 60;
};
export const addHours = (time, h) => {
  const [hh, mm] = time.split(":").map(Number);
  const t = Math.min(23 * 60 + 59, hh * 60 + mm + h * 60);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
export const fmtHours = (h) => (h % 1 ? `${h.toFixed(1)} hrs` : `${h} hr${h === 1 ? "" : "s"}`);

// Derived status. The API stores only active/cancelled; time decides the rest.
export function bookingState(b, now = Date.now()) {
  if (b.status === "cancelled") return "cancelled";
  const s = new Date(b.startsAt).getTime();
  const e = new Date(b.endsAt).getTime();
  if (now < s) return "upcoming";
  if (now <= e) return "ongoing";
  return "completed";
}
export const STATE_LABEL = { upcoming: "Upcoming", ongoing: "In progress", completed: "Completed", cancelled: "Cancelled" };

export const FACILITIES = {
  ev: { label: "EV charging", icon: "Zap" },
  cctv: { label: "CCTV security", icon: "Cctv" },
  "247": { label: "Open 24/7", icon: "Clock" },
  accessible: { label: "Accessible bays", icon: "Accessibility" },
  guard: { label: "Security guard", icon: "ShieldCheck" },
  washroom: { label: "Washrooms", icon: "Bath" },
};
export const TYPES = { covered: "Covered", open: "Open-air", basement: "Basement" };

export const initials = (name = "") => name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export function monthBuckets(n = 6) {
  const out = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ key: `${m.getFullYear()}-${m.getMonth()}`, label: m.toLocaleDateString("en-GB", { month: "short" }), value: 0 });
  }
  return out;
}
export const monthKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth()}`;
};
