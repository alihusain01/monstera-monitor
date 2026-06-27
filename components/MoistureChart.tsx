import { type Point, THIRSTY_THRESHOLD, relativeTime } from "@/lib/readings";

// Dependency-free SVG line chart of average moisture over time, Canopy-styled.
export default function MoistureChart({ points }: { points: Point[] }) {
  if (points.length < 2) {
    return (
      <p className="font-mono text-[11px] text-faint">
        Not enough data yet for a trend — check back after a few readings.
      </p>
    );
  }

  const W = 920,
    H = 220,
    padL = 30,
    padR = 12,
    padT = 12,
    padB = 22;
  const t0 = points[0].t;
  const t1 = points[points.length - 1].t;
  const tSpan = Math.max(1, t1 - t0);
  const x = (t: number) => padL + ((t - t0) / tSpan) * (W - padL - padR);
  const y = (v: number) => padT + (1 - v / 100) * (H - padT - padB);

  const line = points.map((p) => `${x(p.t).toFixed(1)},${y(p.avg).toFixed(1)}`).join(" ");
  const area = `${padL},${(H - padB).toFixed(1)} ${line} ${(W - padR).toFixed(1)},${(H - padB).toFixed(1)}`;
  const gridYs = [0, 25, 50, 75, 100];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Average soil moisture over time">
      {/* horizontal gridlines + % labels */}
      {gridYs.map((v) => (
        <g key={v}>
          <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="rgba(12,58,42,0.10)" strokeWidth={1} />
          <text x={0} y={y(v) + 3} fill="#9ca99a" fontFamily="var(--font-jetbrains-mono), monospace" fontSize={9}>
            {v}
          </text>
        </g>
      ))}

      {/* thirsty threshold */}
      <line
        x1={padL}
        y1={y(THIRSTY_THRESHOLD)}
        x2={W - padR}
        y2={y(THIRSTY_THRESHOLD)}
        stroke="#E6402E"
        strokeWidth={1}
        strokeDasharray="4 4"
      />

      {/* area + line */}
      <polygon points={area} fill="rgba(158,214,88,0.18)" />
      <polyline points={line} fill="none" stroke="#14503A" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

      {/* latest point */}
      <circle cx={x(t1)} cy={y(points[points.length - 1].avg)} r={3.5} fill="#9ED658" stroke="#0C3A2A" strokeWidth={1} />

      {/* time axis: oldest → now */}
      <text x={padL} y={H - 6} fill="#9ca99a" fontFamily="var(--font-jetbrains-mono), monospace" fontSize={9}>
        {relativeTime(new Date(t0).toISOString())}
      </text>
      <text x={W - padR} y={H - 6} textAnchor="end" fill="#9ca99a" fontFamily="var(--font-jetbrains-mono), monospace" fontSize={9}>
        now
      </text>
    </svg>
  );
}
