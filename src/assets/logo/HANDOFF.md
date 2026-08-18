# Handoff: Halaqa logo mark (02 Facet)

## Overview
Halaqa is private spiritual accountability for small groups of Muslims (3–8 people who
already know each other). Members check in daily that they prayed Fajr; the group shares
one streak. The logo is a ring built from six discrete, equal parts — each part is one
member of the halaqa. The mark doubles as a live status indicator: dimming one part means
one member has not checked in yet.

**Locked mark: 02 Facet.** Other explorations (Weave, Knot, crescent variants) exist in the
design file but are NOT the mark to implement.

## About the Design Files
`Halaqa Marks.dc.html` in this bundle is a **design reference created in HTML** — an
exploration document showing every mark, size test, and lockup. It is not production code.
The deliverable for implementation is the SVG set in `assets/` plus the specifications
below, recreated inside the app's existing environment (React/Vue/native/whatever the
codebase uses) with its established patterns. If no environment exists yet, pick the
framework that best fits the project.

## Fidelity
**High-fidelity.** Geometry, colours, and stroke weights below are final. The SVG path data
is authoritative — copy it verbatim rather than redrawing.

## The mark

Canvas: `viewBox="0 0 24 24"`, `fill="none"`.

Single element — a hexagon whose outline is broken into six equal dashes:

```html
<polygon points="12,2.2 20.49,7.1 20.49,16.9 12,21.8 3.51,16.9 3.51,7.1"
         pathLength="60" stroke-dasharray="7.6 2.4" stroke-dashoffset="1.2"
         stroke="currentColor" stroke-width="2.4" />
```

- Hexagon is pointy-top, circumradius 9.8, centred at (12, 12).
- `pathLength="60"` normalises the perimeter to 60 units so each of the six sides gets
  exactly 10: a 7.6 dash (the member) and a 2.4 gap. Do not change these numbers without
  recomputing — the equal-parts read is the entire concept.
- `stroke-dashoffset="1.2"` centres each dash on its side so the gaps land on the corners.
- Stroke weight 2.4, no linecap override (butt), no fill, no gradient, no shadow.
- Colour is inherited via `currentColor` in `assets/mark-facet.svg`.

### Live "one member missing" state
Draw the same polygon twice. The second copy paints ONE dash in the muted tone on top:

```html
<polygon points="…" pathLength="60" stroke-dasharray="7.6 2.4"  stroke-dashoffset="1.2" stroke="{ink}"   stroke-width="2.4"/>
<polygon points="…" pathLength="60" stroke-dasharray="7.6 52.4" stroke-dashoffset="1.2" stroke="{muted}" stroke-width="2.4"/>
```

To dim member *n* (0-indexed, clockwise from the top-right side), set the second polygon's
`stroke-dashoffset` to `1.2 - 10 * n`. Dim several members by rendering one extra polygon
per missing member. Groups smaller than six still use the six-part ring — the mark is the
halaqa, not a headcount.

### Optional crescent
An accent crescent may sit inside the ring at large sizes (app icon, header, splash):

```html
<g transform="translate(-0.16 -0.16) scale(0.38) rotate(-32 32 32)">
  <path d="M36.28 23.01A9 9 0 1 0 36.28 40.99A9.7 9.7 0 0 1 36.28 23.01Z" fill="{accent}"/>
</g>
```

It is a thin sliver (waist ≈ 2.5 units of a 64-unit design box) and **disappears below about
26px** — the 16px favicon must ship without it. See `assets/mark-facet-moon.svg`.

## Size behaviour
Verified legible at 48px, 26px and 16px on both grounds, with and without a dimmed part.
No size-specific variant is needed — one file scales. Never render below 16px.

## Lockups
Font: **Spectral** (Google Fonts), weight 500. Bookish serif, no display quirks. Arabic:
**Noto Naskh Arabic**, weight 500.

| Lockup | Mark size | Gap | Wordmark |
|---|---|---|---|
| Horizontal | 34px | 12px, flex row, centre-aligned | 29px, letter-spacing 0.01em |
| Stacked | 42px | 13px, flex column, centre-aligned | 26px, letter-spacing 0.06em |
| Arabic above Latin | 38px | 9px, flex column, centre-aligned | حلقة 25px in **accent**, line-height 1.5, then "Halaqa" 24px, letter-spacing 0.06em |

Wordmark text is exactly `Halaqa`. No tagline. Arabic never appears in the 16px favicon.
Use `gap` for the spacing, not margins.

## Colours

| Token | Dark mode | Light mode |
|---|---|---|
| ground | `#1C2317` | `#FFF8EC` |
| ink (mark + wordmark) | `#FFF8EC` | `#23281C` |
| accent (crescent, Arabic) | `#97B37E` | `#4E6A3E` |
| muted (dimmed member) | `#5A6350` | `#C3BCA4` |

Two colours maximum per mark. The accent is the only colour in the system — nothing teal,
gold, or purple. No gradients, glows, shadows, 3D, or gloss anywhere.

## Assets
All hand-authored, no third-party sources, each under 500 bytes:

- `assets/mark-facet.svg` — mark using `currentColor` (use this one in components)
- `assets/mark-facet-dark.svg` / `mark-facet-light.svg` — hard-coded ink per ground
- `assets/mark-facet-dark-one-missing.svg` / `mark-facet-light-one-missing.svg` — live state
- `assets/mark-facet-moon.svg` — with the accent crescent, large sizes only

Fonts must be loaded from Google Fonts (Spectral 400/500, Noto Naskh Arabic 500) or
self-hosted equivalents.

## Implementation notes
- Preferred: one `<Logo>` component taking `size`, `missing` (array or count of dimmed
  members), and `crescent` (boolean, ignored under 26px). Inline the SVG so `currentColor`
  and the dim state work — do not use `<img>` for the live-state variant.
- Favicon: `mark-facet-dark.svg` / `mark-facet-light.svg` at 16px, no crescent, no wordmark.
- Animation, if any, should be a slow fade of a dimmed part to ink on check-in. No spinning
  — the mark must never read as a loading spinner.

## Files
- `Halaqa Marks.dc.html` — full exploration document (all marks, size tests, lockups)
- `assets/*.svg` — production-ready mark files
