/**
 * Canopy — Fenestration motif (signature element).
 *
 * Ported verbatim from design/fenestration-motif.js: produces a CSS mask-image
 * data-URL that cuts the Monstera "split-leaf" holes out of a solid-coloured
 * div, so the same motif works over any surface colour (Sap, Surface, Berry, Ink).
 */

type FenestrationOpts = {
  perforations?: number; // ovals per side
  holeSize?: number; // interior oval size multiplier
  holeSlant?: number; // vein tilt toward the leaf tip (deg)
  slitDepth?: number; // marginal edge-slit depth
};

export function fenestrationMaskImage(opts: FenestrationOpts = {}): string {
  const N = Math.max(3, Math.round(opts.perforations ?? 7));
  const sz = opts.holeSize ?? 1;
  const slant = opts.holeSlant ?? 18;
  const slit = opts.slitDepth ?? 1;

  const W = 480,
    H = 120,
    midY = 60,
    margin = 9;
  const leftPad = 44,
    rightPad = W - 44,
    span = rightPad - leftPad;
  const halfH = midY - margin; // 51
  const ribOffset = 6; // clear zone either side of the midrib

  const ell = (cx: number, cy: number, rx: number, ry: number, rot: number) =>
    `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(
      1,
    )}" ry="${ry.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${cx.toFixed(
      1,
    )} ${cy.toFixed(1)})" fill="#000"/>`;
  const grade = (f: number) => 0.5 + 0.5 * Math.sin(Math.PI * f); // peak mid-leaf

  let holes = "";
  [-1, 1].forEach((sgn) => {
    const rot = sgn < 0 ? slant : -slant; // major axis leans toward tip

    // interior fenestrations: a row of tilted ovals flanking the midrib
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N;
      const cx = leftPad + f * span;
      const g = grade(f);
      const ry = Math.max(7, halfH * 0.4 * sz * g);
      const rx = Math.max(4, ry * 0.46);
      const cy = midY + sgn * (ribOffset + ry * 0.92);
      holes += ell(cx, cy, rx, ry, rot);
    }

    // marginal slits: open notches cutting in from the edge, interleaved
    const margY = sgn < 0 ? margin : H - margin;
    for (let i = 0; i < N - 1; i++) {
      const f = (i + 1) / N;
      const cx = leftPad + f * span;
      const g = grade(f);
      const ry = halfH * 0.46 * slit * (0.6 + 0.4 * g);
      const rx = Math.max(2.4, ry * 0.16);
      const cy = margY - sgn * (ry - 7); // push past edge → reads as open cut
      holes += ell(cx, cy, rx, ry, rot);
    }
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><mask id="fen" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="#fff"/>${holes}</mask><rect width="${W}" height="${H}" fill="#000" mask="url(#fen)"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

type FenestrationProps = FenestrationOpts & {
  /** Background colour the holes are cut from. Defaults to Sap. */
  color?: string;
  /** Band height in px. */
  height?: number;
  className?: string;
};

/** A solid colour band with the fenestration holes masked out of it. */
export default function Fenestration({
  color = "var(--sap)",
  height = 150,
  className,
  ...opts
}: FenestrationProps) {
  const mask = fenestrationMaskImage(opts);
  return (
    <div
      aria-hidden
      className={className}
      style={{
        background: color,
        height,
        borderRadius: 4,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}
