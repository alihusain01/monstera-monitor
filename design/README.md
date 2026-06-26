# Handoff: Canopy Design System (Monstera deliciosa)

## Overview
**Canopy** is the visual design system for a Monstera-plant-care product. It is bold and broad: large extra-bold uppercase type, filled deep-green surfaces, a warm paper background, and a signature **fenestration** motif (the split-leaf holes) used as a structural, masked band. This package documents the full system — colour, typography, the fenestration motif, buttons, components, and motion — so it can be implemented in a real codebase.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing the intended look and behaviour, **not production code to copy directly**. The HTML uses an internal "Design Component" runtime (`support.js`, `<x-dc>` tags, `{{ }}` template holes) that is **specific to the design tool and should not be ported**. 

Your task is to **recreate these designs in the target codebase's existing environment** (React, Vue, SwiftUI, native, etc.) using its established patterns, component primitives, and styling approach. If no environment exists yet, choose the most appropriate framework for the project and implement there. Treat the HTML as the source of truth for *appearance and behaviour*; re-express the structure idiomatically in your stack.

## Fidelity
**High-fidelity (hifi).** Final colours, typography, spacing, radii, and interactions are specified. Recreate the UI pixel-perfectly using the codebase's existing libraries and patterns. All hex values, sizes, and weights below are authoritative.

---

## Design Tokens

### Colour
| Token | Name | Hex | Usage |
|---|---|---|---|
| `--paper` | Paper | `#F1EEE2` | Primary background (warm off-white) |
| `--paper-2` | Paper alt | `#F7F4EC` | Inset cards / secondary surfaces on paper |
| `--ink` | Ink | `#0C3A2A` | Primary text; dark UI surfaces |
| `--surface` | Surface | `#14503A` | Filled cards, secondary green fills |
| `--leaf` | Leaf | `#3C7D5E` | Mid-green accents, section numerals |
| `--sap` | Sap | `#9ED658` | Primary action / highlight (lime) |
| `--berry` | Berry | `#E6402E` | Alerts, destructive, sparing accent |
| `--ink-on-dark` | — | `#F1EEE2` | Text on Ink/Surface |
| `--muted` | — | `#3a4a40` | Body text on paper |
| `--meta` | — | `#5a6b60` | Mono labels / captions |
| `--faint` | — | `#9ca99a` | Tertiary / placeholder text |

Hairlines/borders on paper: `rgba(12,58,42,0.14)` (also `.12`–`.20` by weight).

**Pairing rules**
- DO: Sap on Ink for primary action; Paper on Ink for body; Berry only as a sharp, sparing accent.
- DON'T: Sap text on Paper — contrast too low to read.
- One primary (Sap) action per view.

### Typography
Two families only.
- **Archivo** (Google Fonts) — display, headings, body, button labels. Weights used: 400, 500, 600, 700, 800, 900.
- **JetBrains Mono** (Google Fonts) — labels, captions, data, hex codes, eyebrows. Weights: 400, 500, 600.

| Role | Family / Weight | Size | Line-height | Tracking | Case |
|---|---|---|---|---|---|
| Display | Archivo 900 | 54–140px | 0.86–0.92 | -0.035em | UPPERCASE |
| H1 | Archivo 800 | 36–40px | 1.0 | -0.02em | UPPERCASE |
| H2 | Archivo 700/800 | 23px | 1.05 | -0.01em | UPPERCASE |
| H3 (card title) | Archivo 800 | 26px | 1.0 | -0.02em | UPPERCASE |
| Body L | Archivo 500 | 17–19px | 1.5 | 0 | sentence |
| Body | Archivo 500 | 14.5px | 1.55 | 0 | sentence |
| Label / eyebrow | JetBrains Mono 500/600 | 10–13px | — | 0.16–0.26em | UPPERCASE |
| Data / caption | JetBrains Mono 400/500 | 11px | 1.7 | 0 | as-is |

### Spacing & layout
- Content column max-width: **1040px**, centered, horizontal padding **48px**.
- Section vertical rhythm: **64px** top padding (first section 80px), section header has a **2px solid Ink** bottom rule with **18px** padding below it and **40–44px** margin under the rule.
- Section header pattern: mono numeral (`01`, `02`…) in Leaf + uppercase H2, baseline-aligned, 16px gap.
- Common gaps: card grids 14–36px; button row 18px.

### Radius
- Buttons, swatches, small cards: **6px**
- Medium cards / inputs: **6px**
- Large cards (plant card, motion panel): **8px**
- Pills / badges: **99px**
- Fenestration bands: **4px**

### Shadow
The system is largely flat. Cards on paper use hairline borders rather than shadows. Where elevation is needed, keep it subtle: `0 1px 3px rgba(0,0,0,0.10)`.

### Motion — "Unfurl"
- Loaders and entrances open upward from the base (scale on Y axis with a slight rotation settle).
- Keyframes: `0%` → `scaleY(0.04) rotate(-6deg)`, opacity 0; `55%` → opacity 1; `100%` → `scaleY(1) rotate(0deg)`, opacity 1.
- `transform-origin: 50% 100%` (base).
- Easing **`cubic-bezier(.22,.61,.36,1)`**, duration **~1.9s**.
- Stagger elements by **~180ms**.

---

## The Fenestration Motif (signature element)
A masked band evoking a split Monstera leaf: graded oval holes flanking a central horizontal midrib, each tilted toward the leaf tip, with open marginal slits cutting in from the top and bottom edges. It is rendered as an **SVG mask applied to a solid-colour rectangle**, so the holes are true cut-outs and the band works over **any** surface colour (used over Sap, Surface, Berry, Ink).

**How it works**
1. Generate an SVG (viewBox `0 0 480 120`, `preserveAspectRatio="none"`) containing a white full-bleed `<rect>` and black `<ellipse>` holes inside a `<mask>`; a black rect is painted through that mask.
2. Encode the SVG as a `data:` URL and apply it via CSS `mask-image` / `-webkit-mask-image` with `mask-size: 100% 100%; mask-repeat: no-repeat` on the coloured `div`.

**Geometry / parameters** (tunable; defaults in parens)
- `perforations` per side (7) — interior oval count per half.
- `holeSize` (1.0) — scales interior oval major axis.
- `holeSlant` degrees (18) — vein tilt toward the tip; ovals on the top half rotate `+slant`, bottom half `-slant`.
- `slitDepth` (1.0) — depth of the marginal edge slits.
- Interior ovals: major axis `ry = halfH * 0.40 * holeSize * grade(f)`, minor `rx = ry * 0.46`, where `halfH = 51` and `grade(f) = 0.5 + 0.5*sin(π·f)` (largest mid-leaf, tapering to base/tip). Centred at `ribOffset(6) + ry*0.92` from the midrib.
- Marginal slits (between ovals): thin ellipses `rx = ry*0.16`, pushed past the edge so they read as open cuts.

The exact generator is in `Canopy Style Guide.dc.html` (the `renderVals()` method) and `fenestration-motif.js` in this bundle — a framework-agnostic copy you can drop in. Recommended: implement as a small component that returns the `mask-image` data-URL given the four params, or pre-render a few SVG assets if the params are fixed per use.

---

## Screens / Views
This is a **style-guide / spec page**, not an app flow. It documents the system in eight stacked sections. Implement these as a reference page and/or as reusable primitives.

### Cover
- **Layout**: Full-width Ink (`#0C3A2A`) block. Inner column max-width 1040px, padding `72px 48px 0`. Mono eyebrow (Sap, tracked .26em, uppercase) → giant display "Canopy." (Archivo 900, **140px**, uppercase, tracking -.035em; the period is Sap). Below: a flex row with a 19px Paper-opacity intro paragraph (max 46ch) and a right-aligned mono meta block (version / date / direction).
- **Fenestration band**: full-bleed, height **150px**, background **Sap**, masked with the motif, sitting flush at the bottom of the Ink block (margin-top 56px).

### 01 Principles
- 3-column grid (`repeat(3,1fr)`, gap 36px). Each: mono letter (A/B/C) → H3 (Archivo 800, 23px, uppercase) → body (14.5px, `#3a4a40`).
- Copy: "Structural, not decorative" / "Loud where it counts" / "Always growing".

### 02 Colour
- 5-column swatch grid (gap 14px). Each swatch: 128px-tall rounded(3px) colour block (Paper swatch gets a hairline border) → name (Archivo 700, 15px) → mono block (hex / token / usage).
- Below: two side-by-side guidance cards — a wide **DO** card on Ink (Sap eyebrow) and a narrower **DON'T** card on Paper-alt (Berry-tinted eyebrow `#c0563f`).

### 03 Typography
- Two specimen cards (flex, min-width 240px): **Display/Headlines** on Sap showing "Aa" in Archivo 900 72px; **Labels/Captions/Data** on Ink showing "Aa" in JetBrains Mono. Each lists weights used.
- Type scale list: stacked rows separated by `1px rgba(12,58,42,.14)` top borders. Left = live specimen, right = fixed-width (200px) mono spec. Rows: Display, H1, H2, Body L, Label.

### 04 Fenestration
- Intro paragraph (16px, max 60ch).
- Hero band: height 150px, **Surface** `#14503A`, masked.
- Row of three smaller bands (height 96px, gap 16px): **Sap**, **Berry**, **Ink** — demonstrating the motif over any colour.
- Mono caption listing the tunable params.

### 05 Buttons
- Flex row, gap 18px, wrap. Variants (all Archivo 700, 14px, uppercase, tracking .03em, radius 6px, padding 14×26):
  - **Primary** — bg Sap `#9ED658`, text Ink; hover `#b0e06d`. Label "Water now".
  - **Secondary** — bg Ink, text Paper; hover `#14503A`.
  - **Outline** — transparent, 2px Ink border, padding 12×24; hover fills Ink / text Paper.
  - **Destructive** — bg Berry `#E6402E`, text Paper; hover `#f0513f`.
  - **Disabled** — bg `rgba(12,58,42,.14)`, text `rgba(12,58,42,.4)`, `cursor:not-allowed`.
- Mono spec caption beneath.

### 06 Components
- 2-column grid (`1.3fr 1fr`, gap 24px, align start).
- **Plant card** (left): Ink card, radius 8px, overflow hidden. Top: 150px striped placeholder (`repeating-linear-gradient(135deg,#103f2e 0 9px,#16493a 9px 18px)`, centered mono "leaf photo"). Body padding `20px 22px 24px`: a status pill row (Sap "Healthy" pill + Sap mono "Water in 2 days") → title "Split-leaf 04" (Archivo 800, 26px, Paper, uppercase) → subtitle (Paper @ .6 opacity, 13.5px) → full-width primary button.
- **Right column** (flex, gap 20px): an **input field** card (Paper-alt, hairline border, radius 8px, padding 22px) with a mono label and a text input (white bg, 1.5px border `rgba(12,58,42,.2)`, radius 6px, focus border `#14503A`); and a **status badges** group — pills (radius 99px, mono 11px, tracked .1em, uppercase): "Healthy" (Sap/Ink), "Thirsty" (Ink bg / Sap text), "Overdue" (Berry/Paper).

### 07 Motion
- Panel: Paper-alt, hairline border, radius 8px, padding 40px, flex row gap 32px.
- Left: three "leaflet" bars (widths 16/19/16px, heights 44/72/50px, colours Surface/Sap/Surface, asymmetric leaf radii) running the **unfurl** animation with staggered delays (0 / .18s / .36s).
- Right: H3 "Unfurl" + body describing the motion spec.

### Footer
- Ink block, padding 48px. Inner 1040px row: "Canopy." wordmark (Archivo 900, 30px, Sap period) on the left; right-aligned mono meta.

---

## Interactions & Behavior
- **Buttons**: hover colour shifts as specified above; disabled is non-interactive. No other state shown — apply the codebase's standard focus-visible ring (suggest 2px Surface `#14503A` outline to match the input focus).
- **Input**: focus changes border colour to `#14503A`.
- **Animation**: only the "unfurl" loader. Looping `infinite alternate` in the demo; in production use it once on entrance (forward only) or as an indeterminate loader.
- **Responsive**: column-based grids should collapse to single column below ~720px; the 5-up colour grid can wrap to 2–3 up; display type should scale down (clamp the 140px cover to viewport). Not formally specified — use codebase breakpoints.

## State Management
The style guide itself is static (no app state). The fenestration component takes four numeric params (`perforations`, `holeSize`, `holeSlant`, `slitDepth`) — expose as props with the defaults above. The plant card implies app data: `name`, `species`, `status` (`healthy` | `thirsty` | `overdue`), `nextWaterIn`, `light`, `photoUrl`.

## Assets
- **Fonts**: Archivo & JetBrains Mono (Google Fonts) — load equivalently in the target app.
- **Images**: none included. The striped blocks are CSS placeholders for real **leaf photos** — wire to actual image URLs.
- **Icons**: none used. If the app needs icons, choose a set that matches the bold, geometric tone.
- **Fenestration**: generated, not an asset — see `fenestration-motif.js`.

## Files
- `Canopy Style Guide.dc.html` — the full style-guide spec page (primary reference).
- `Monstera Directions.dc.html` — the original three-direction exploration (Canopy is Direction B); included for context on alternatives considered.
- `fenestration-motif.js` — framework-agnostic generator for the signature motif (returns a CSS `mask-image` data-URL).
- `support.js` — the design-tool runtime the HTML depends on. **Do not port**; included only so the HTML files open and render for reference.

> Note: the `.dc.html` files require `support.js` alongside them to render. They are references for *look and behaviour* — recreate idiomatically in your stack.
