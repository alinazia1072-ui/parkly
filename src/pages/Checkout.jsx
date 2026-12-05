// SCREEN 5 — Checkout & payment (DEMO: no real payment is processed)
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import ParkingArt from "../components/ParkingArt";
import ReservationPass from "../components/ReservationPass";
import { Field } from "../components/Form";
import { Breadcrumbs, Empty } from "../components/UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { fmtDate, fmtHours, fmtTime, hoursBetween, money } from "../lib/format";
import { to12 } from "./ParkingDetails";

const METHODS = [
  { id: "card", icon: "CreditCard", label: "Card", note: "Visa, Mastercard" },
  { id: "wallet", icon: "Smartphone", label: "Digital wallet", note: "JazzCash, Easypaisa" },
  { id: "gate", icon: "Banknote", label: "Pay at gate", note: "Cash on arrival" },
];
const SERVICE_FEE = 0;

export default function Checkout() {
  const { id } = useParams();
  const [qs] = useSearchParams();
  const date = qs.get("date"), start = qs.get("start"), end = qs.get("end");
  const { spaceById, book } = useDemo();
  const { toast } = useUI();
  const nav = useNavigate();
  const s = spaceById(id);
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [wallet, setWallet] = useState({ provider: "JazzCash", phone: "" });
  const [agree, setAgree] = useState(false);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const hours = date && start && end ? hoursBetween(start, end) : 0;
  if (!s) return <div className="container section"><Empty icon="MapPinOff" title="Parking space not found" action={<Link to="/explore" className="btn">Explore parking</Link>} /></div>;
  if (!date || hours < 1) return <div className="container section"><Empty icon="CalendarX" title="Choose your booking time first" action={<Link to={`/parking/${id}#book`} className="btn">Choose a time</Link>} /></div>;

  if (done) return <Success b={done} method={method} />;

  const subtotal = Math.round(hours * s.pricePerHour);
  const total = subtotal + SERVICE_FEE;

  const validate = () => {
    const e = {};
    if (method === "card") {
      if (!card.name.trim()) e.name = "Enter the name on the card";
      if (card.number.replace(/\s/g, "").length !== 16) e.number = "Card number must be 16 digits";
      const [mm, yy] = card.exp.split("/").map(Number);
      const now = new Date();
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.exp)) e.exp = "Use MM/YY";
      else if (2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1)) e.exp = "This card has expired";
      if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = "3 or 4 digits";
    }
    if (method === "wallet" && !/^03\d{9}$/.test(wallet.phone.replace(/[\s-]/g, ""))) e.phone = "Enter an 11-digit number starting with 03";
    if (!agree) e.agree = "Please accept the booking terms";
    setErrs(e);
    return !Object.keys(e).length;
  };

  const confirm = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setCard({ name: "", number: "", exp: "", cvc: "" }); // card details are discarded, never stored
    await new Promise((r) => setTimeout(r, 1100));
    try {
      const b = book({ spaceId: s._id, date, start, end, method });
      setDone(b);
      window.scrollTo(0, 0);
    } catch (err) { toast(err.message, "error"); }
    finally { setBusy(false); }
  };

  const setNum = (v) => setCard({ ...card, number: v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ") });
  const setExp = (v) => { const d = v.replace(/\D/g, "").slice(0, 4); setCard({ ...card, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }); };
  const brand = card.number.startsWith("4") ? "VISA" : /^5[1-5]/.test(card.number) ? "MASTERCARD" : "";

  return (
    <div className="container checkout">
      <Breadcrumbs items={[{ label: "Explore", to: "/explore" }, { label: s.name, to: `/parking/${id}` }, { label: "Checkout" }]} />
      <ol className="stepper" aria-label="Booking progress">
        <li className="done"><span><Icon name="Check" size={14} /></span>Choose time</li>
        <li className="current"><span>2</span>Payment</li>
        <li><span>3</span>Confirmed</li>
      </ol>

      <div className="checkout-grid">
        <form className="pay-card" onSubmit={confirm} noValidate>
          <h1 className="page-title">Checkout</h1>
          <div className="alert info"><Icon name="FlaskConical" size={18} /><span><b>Payment demo.</b> No payment is processed and card details are never saved or sent. Use any test numbers, e.g. 4242 4242 4242 4242.</span></div>

          <fieldset className="methods">
            <legend className="sum-title">Payment method</legend>
            {METHODS.map((m) => (
              <label key={m.id} className={`method ${method === m.id ? "on" : ""}`}>
                <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => { setMethod(m.id); setErrs({}); }} />
                <span className="method-icon"><Icon name={m.icon} /></span>
                <span><b>{m.label}</b><span className="muted xs">{m.note}</span></span>
              </label>
            ))}
          </fieldset>

          {method === "card" && (
            <>
              <div className="card-visual" aria-hidden="true">
                <div className="row between"><Icon name="Nfc" size={22} /><b>{brand}</b></div>
                <span className="cv-chip" />
                <span className="cv-num">{card.number || "•••• •••• •••• ••••"}</span>
                <div className="row between"><span>{card.name.toUpperCase() || "CARDHOLDER NAME"}</span><span>{card.exp || "MM/YY"}</span></div>
              </div>
              <div className="form-grid">
                <Field className="full" label="Name on card" error={errs.name}><input autoComplete="off" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="As printed on the card" /></Field>
                <Field className="full" label="Card number" error={errs.number}><input autoComplete="off" inputMode="numeric" value={card.number} onChange={(e) => setNum(e.target.value)} placeholder="4242 4242 4242 4242" /></Field>
                <Field label="Expiry" error={errs.exp}><input autoComplete="off" inputMode="numeric" value={card.exp} onChange={(e) => setExp(e.target.value)} placeholder="MM/YY" /></Field>
                <Field label="CVC" error={errs.cvc}><input autoComplete="off" inputMode="numeric" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="123" /></Field>
              </div>
            </>
          )}
          {method === "wallet" && (
            <div className="form-grid">
              <div className="wallets full">
                {["JazzCash", "Easypaisa", "SadaPay"].map((w) => (
                  <button type="button" key={w} className={`wallet-chip ${wallet.provider === w ? "on" : ""}`} onClick={() => setWallet({ ...wallet, provider: w })}>{w}</button>
                ))}
              </div>
              <Field className="full" label={`${wallet.provider} mobile number`} error={errs.phone} hint="In a live app you would approve the payment in your wallet app.">
                <input inputMode="tel" value={wallet.phone} onChange={(e) => setWallet({ ...wallet, phone: e.target.value })} placeholder="03XX XXXXXXX" />
              </Field>
            </div>
          )}
          {method === "gate" && <div className="alert info"><Icon name="Banknote" size={18} /><span>Your spot is reserved now. Pay {money(total)} in cash to the attendant when you arrive.</span></div>}

          <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I agree to the booking terms and this car park’s rules.</label>
          {errs.agree && <p className="field-error"><Icon name="CircleAlert" size={14} />{errs.agree}</p>}

          <button className="btn block lg" disabled={busy}>
            {busy ? <><Icon name="LoaderCircle" className="spin" size={18} />Confirming booking…</> : <><Icon name="Lock" size={17} />Confirm booking · {money(total)}</>}
          </button>
        </form>

        <aside className="order-card">
          <div className="order-img"><ParkingArt seed={s._id} /></div>
          <h3>{s.name}</h3>
          <p className="muted small row gap-xs"><Icon name="MapPin" size={14} />{s.address}, {s.city}</p>
          <dl className="order-list">
            <div><dt>Date</dt><dd>{fmtDate(date + "T00:00", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</dd></div>
            <div><dt>Arrival</dt><dd>{to12(start)}</dd></div>
            <div><dt>Departure</dt><dd>{to12(end)}</dd></div>
            <div><dt>Duration</dt><dd>{fmtHours(Math.round(hours * 10) / 10)}</dd></div>
            <div className="sep"><dt>Price per hour</dt><dd>{money(s.pricePerHour)}</dd></div>
            <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div><dt>Service fee</dt><dd>{SERVICE_FEE ? money(SERVICE_FEE) : "Free"}</dd></div>
            <div className="total"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          <button type="button" className="link-btn small" onClick={() => nav(`/parking/${id}#book`)}><Icon name="Pencil" size={14} />Change date or time</button>
        </aside>
      </div>
    </div>
  );
}

function Success({ b, method }) {
  const download = () => {
    const text = ["PARKLY – RESERVATION SUMMARY (demo)", "", `Reservation ID: ${b.code}`, `Parking: ${b.space.name}`, `Address: ${b.space.address}, ${b.space.city}`,
      `Spot: ${b.spot}`, `Date: ${fmtDate(b.startsAt)}`, `Arrival: ${fmtTime(b.startsAt)}`, `Departure: ${fmtTime(b.endsAt)}`, `Total: ${money(b.amount)}`,
      `Payment: ${method === "gate" ? "Pay at gate" : "Demo payment – nothing charged"}`].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    Object.assign(document.createElement("a"), { href: url, download: `Parkly-${b.code}.txt` }).click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="container section">
      <ol className="stepper center-row no-print" aria-label="Booking progress">
        <li className="done"><span><Icon name="Check" size={14} /></span>Choose time</li>
        <li className="done"><span><Icon name="Check" size={14} /></span>Payment</li>
        <li className="current"><span>3</span>Confirmed</li>
      </ol>
      <div className="confirm">
        <div className="confirm-head">
          <span className="result-icon ok pop-in"><Icon name="Check" size={36} /></span>
          <h1>Booking confirmed!</h1>
          <p className="muted">Spot <b>{b.spot}</b> at {b.space.name} is reserved for you. {method === "gate" ? "Pay at the gate when you arrive." : "This was a demo payment, so nothing was charged."}</p>
        </div>
        <div className="ticket">
          <div className="ticket-main">
            <div className="row between">
              <div><span className="muted xs">Reservation ID</span><strong className="code">{b.code}</strong></div>
              <span className="pill upcoming">Confirmed</span>
            </div>
            <h2>{b.space.name}</h2>
            <p className="muted small row gap-xs"><Icon name="MapPin" size={14} />{b.space.address}, {b.space.city}</p>
            <dl className="ticket-grid">
              <div><dt>Date</dt><dd>{fmtDate(b.startsAt, { weekday: "short", day: "numeric", month: "short" })}</dd></div>
              <div><dt>Arrival</dt><dd>{fmtTime(b.startsAt)}</dd></div>
              <div><dt>Departure</dt><dd>{fmtTime(b.endsAt)}</dd></div>
              <div><dt>Spot</dt><dd className="accent">{b.spot}</dd></div>
              <div><dt>Total</dt><dd>{money(b.amount)}</dd></div>
              <div><dt>Payment</dt><dd>{METHODS.find((m) => m.id === method)?.label}</dd></div>
            </dl>
          </div>
          <div className="ticket-side">
            <ReservationPass code={b.code} size={128} />
            <span className="xs">Show at the entrance (demo pass)</span>
          </div>
        </div>
        <div className="row gap-sm wrap center-row no-print">
          <Link to="/dashboard" className="btn"><Icon name="LayoutDashboard" size={17} />Go to my dashboard</Link>
          <button className="btn ghost" onClick={() => window.print()}><Icon name="Printer" size={17} />Print</button>
          <button className="btn ghost" onClick={download}><Icon name="Download" size={17} />Download</button>
          <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${b.space.address}, ${b.space.city}`)}`}><Icon name="Navigation" size={17} />Directions</a>
        </div>
      </div>
    </div>
  );
}
