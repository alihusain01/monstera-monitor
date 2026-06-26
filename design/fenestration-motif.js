/**
 * Canopy — Fenestration motif generator (framework-agnostic).
 *
 * Produces a CSS mask-image data-URL that cuts the signature Monstera
 * "split-leaf" holes out of any solid-coloured element. Apply the returned
 * string to BOTH `maskImage` and `WebkitMaskImage`, with:
 *   mask-size: 100% 100%; mask-repeat: no-repeat;
 *
 * The element keeps its own background colour — the mask only removes the holes,
 * so the same motif works over Sap, Surface, Berry, Ink, etc.
 *
 * Usage (vanilla):
 *   el.style.background = '#9ED658';
 *   const url = fenestrationMaskImage();
 *   el.style.maskImage = url;
 *   el.style.webkitMaskImage = url;
 *   el.style.maskSize = el.style.webkitMaskSize = '100% 100%';
 *   el.style.maskRepeat = el.style.webkitMaskRepeat = 'no-repeat';
 *
 * Usage (React):
 *   const mask = fenestrationMaskImage({ perforations: 7 });
 *   <div style={{ background:'#14503A', height:150, borderRadius:4,
 *     maskImage:mask, WebkitMaskImage:mask,
 *     maskSize:'100% 100%', WebkitMaskSize:'100% 100%',
 *     maskRepeat:'no-repeat', WebkitMaskRepeat:'no-repeat' }} />
 */
function fenestrationMaskImage(opts = {}) {
  const N     = Math.max(3, Math.round(opts.perforations ?? 7)); // ovals per side
  const sz    = opts.holeSize  ?? 1;    // interior oval size multiplier
  const slant = opts.holeSlant ?? 18;   // vein tilt toward the leaf tip (deg)
  const slit  = opts.slitDepth ?? 1;    // marginal edge-slit depth

  const W = 480, H = 120, midY = 60, margin = 9;
  const leftPad = 44, rightPad = W - 44, span = rightPad - leftPad;
  const halfH = midY - margin;   // 51
  const ribOffset = 6;           // clear zone either side of the midrib

  const ell = (cx, cy, rx, ry, rot) =>
    `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="#000"/>`;
  const grade = (f) => 0.5 + 0.5 * Math.sin(Math.PI * f); // peak mid-leaf

  let holes = "";
  [-1, 1].forEach((sgn) => {                 // -1 = top half, +1 = bottom half
    const rot = sgn < 0 ? slant : -slant;    // major axis leans toward tip

    // interior fenestrations: a row of tilted ovals flanking the midrib
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N;
      const cx = leftPad + f * span;
      const g = grade(f);
      const ry = Math.max(7, halfH * 0.40 * sz * g);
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
      const cy = margY - sgn * (ry - 7);     // push past edge → reads as open cut
      holes += ell(cx, cy, rx, ry, rot);
    }
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><mask id="fen" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="#fff"/>${holes}</mask><rect width="${W}" height="${H}" fill="#000" mask="url(#fen)"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

// Raw SVG string (no CSS url() wrapper) — handy if you'd rather inline an <svg>
// asset or save pre-rendered files for fixed parameters.
function fenestrationSvg(opts = {}) {
  const url = fenestrationMaskImage(opts);
  return decodeURIComponent(url.slice('url("data:image/svg+xml,'.length, -2));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fenestrationMaskImage, fenestrationSvg };
}
