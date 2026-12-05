// QR-style pass — a visual demonstration only (not a scannable or validated QR code).
export default function ReservationPass({ code, size = 112, light }) {
  const n = 21;
  const bits = [];
  let h = [...code].reduce((a, c) => (a * 131 + c.charCodeAt(0)) >>> 0, 2166136261);
  for (let i = 0; i < n * n; i++) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; bits.push(h % 2 === 0); }
  const finder = (x, y) => {
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const dx = x - fx, dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5) ? 1 : 0;
    }
    return -1;
  };
  return (
    <div className={`pass ${light ? "light" : ""}`}>
      <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={`Reservation pass ${code} (demo)`}>
        <rect width={n} height={n} fill="#fff" />
        {Array.from({ length: n * n }).map((_, i) => {
          const x = i % n, y = Math.floor(i / n);
          const f = finder(x, y);
          const on = f === -1 ? bits[i] : f === 1;
          return on ? <rect key={i} x={x} y={y} width="1" height="1" fill="#14264A" /> : null;
        })}
      </svg>
      <span>{code}</span>
    </div>
  );
}
