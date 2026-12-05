// Generated parking illustrations (no stock photos). Same id → same picture.
const PALETTES = [
  ["#14264A", "#1E3563", "#F16B83"],
  ["#1B3A5C", "#24507A", "#FFB547"],
  ["#20304F", "#2E4470", "#5CC8A1"],
  ["#2A2350", "#3A3170", "#F16B83"],
];
const hash = (s = "") => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export default function ParkingArt({ seed = "", variant = 0, className = "" }) {
  const h = hash(seed) + variant * 13;
  const [bg, mid, accent] = PALETTES[h % PALETTES.length];
  const filled = Array.from({ length: 7 }, (_, i) => (h >> i) % 3 !== 0);
  const view = variant % 3;
  return (
    <svg className={`art ${className}`} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Parking illustration">
      <rect width="320" height="180" fill={bg} />
      {view === 1 ? (
        <>
          <rect x="20" y="30" width="280" height="120" rx="8" fill={mid} />
          {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={30 + i * 56} y="40" width="44" height="100" rx="4" fill="none" stroke="#ffffff22" strokeWidth="2" />)}
          {filled.slice(0, 5).map((f, i) => f && <Car key={i} x={36 + i * 56} y={62} color={i === h % 5 ? accent : "#ffffffcc"} vertical />)}
        </>
      ) : view === 2 ? (
        <>
          <path d="M0 140 L320 100 L320 180 L0 180Z" fill={mid} />
          <rect x="190" y="30" width="90" height="80" rx="6" fill={mid} />
          <rect x="203" y="44" width="64" height="34" rx="4" fill="#ffffff18" />
          <text x="235" y="68" textAnchor="middle" fontFamily="inherit" fontWeight="800" fontSize="22" fill={accent}>P</text>
          <Car x={60} y={128} color={accent} />
          <Car x={130} y={118} color="#ffffffcc" />
        </>
      ) : (
        <>
          <rect x="0" y="78" width="320" height="24" fill={mid} />
          <path d="M0 90 H320" stroke="#ffffff55" strokeWidth="2" strokeDasharray="12 10" />
          {Array.from({ length: 7 }).map((_, i) => (
            <g key={i}>
              <path d={`M${12 + i * 44} 20 v48 M${12 + i * 44} 112 v48`} stroke="#ffffff22" strokeWidth="2" />
              {filled[i] && <Car x={18 + i * 44} y={28} color={i === h % 7 ? accent : "#ffffffcc"} vertical />}
              {filled[(i + 3) % 7] && <Car x={18 + i * 44} y={118} color="#ffffff99" vertical />}
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

function Car({ x, y, color, vertical }) {
  return vertical ? (
    <g transform={`translate(${x} ${y})`}>
      <rect width="32" height="42" rx="8" fill={color} />
      <rect x="5" y="7" width="22" height="9" rx="3" fill="#14264A55" />
      <rect x="5" y="27" width="22" height="7" rx="3" fill="#14264A40" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y})`}>
      <rect width="56" height="24" rx="9" fill={color} />
      <rect x="12" y="-9" width="30" height="14" rx="6" fill={color} />
      <circle cx="14" cy="24" r="6" fill="#0b1630" /><circle cx="44" cy="24" r="6" fill="#0b1630" />
    </g>
  );
}
