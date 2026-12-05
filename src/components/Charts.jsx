// Small dependency-free SVG charts.
export function BarChart({ data, height = 190, format = (v) => v, color = "var(--navy)", highlightLast = true }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 100 / data.length;
  if (!data.some((d) => d.value)) return <p className="muted small chart-empty">No data for this period yet.</p>;
  return (
    <div className="bar-chart" style={{ height }}>
      {data.map((d, i) => (
        <div className="bar-col" key={d.label + i} style={{ width: `${w}%` }}>
          <span className="bar-val">{d.value ? format(d.value) : ""}</span>
          <div className="bar-track">
            <div className="bar" title={`${d.label}: ${format(d.value)}`}
              style={{ height: `${(d.value / max) * 100}%`, background: highlightLast && i === data.length - 1 ? "var(--coral)" : color }} />
          </div>
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Donut({ parts, size = 150, label }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 15.915;
  let offset = 25;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 42 42" width={size} height={size} role="img" aria-label={label}>
        <circle cx="21" cy="21" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
        {total > 0 && parts.map((p) => {
          const pct = (p.value / total) * 100;
          const el = <circle key={p.label} cx="21" cy="21" r={r} fill="none" stroke={p.color} strokeWidth="5"
            strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={offset} />;
          offset -= pct;
          return el;
        })}
        <text x="21" y="22.5" textAnchor="middle" className="donut-num">{total}</text>
        <text x="21" y="27" textAnchor="middle" className="donut-cap">total</text>
      </svg>
      <ul className="legend">
        {parts.map((p) => <li key={p.label}><i style={{ background: p.color }} />{p.label}<b>{p.value}</b></li>)}
      </ul>
    </div>
  );
}

export function HBars({ data, format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="muted small chart-empty">No data yet.</p>;
  return (
    <ul className="hbars">
      {data.map((d) => (
        <li key={d.label}>
          <div className="row between"><span className="ellipsis">{d.label}</span><b>{format(d.value)}</b></div>
          <div className="hbar-track"><i style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
