/**
 * The Halaqa mark — "02 Facet", per design_handoff_halaqa_logo.
 *
 * A hexagon whose outline is broken into six equal dashes: each dash is one
 * member of the halaqa. The path data below is authoritative and copied
 * verbatim from assets/mark-facet.svg — pathLength="60" normalises the
 * perimeter so every side gets exactly 10 units (a 7.6 dash and a 2.4 gap),
 * and dashoffset 1.2 centres each dash on its side so the gaps land on the
 * corners. Do not adjust these numbers without recomputing all four: the
 * equal-parts read is the whole concept.
 *
 * The ring inherits `currentColor`, so colour comes from the parent's text
 * colour rather than a prop.
 *
 * `missing` dims members to show who hasn't checked in yet — one extra
 * polygon per dimmed member, drawn on top with a single-dash pattern.
 * Members are 0-indexed clockwise from the top-right side. The ring always
 * has six parts regardless of headcount: the mark is the halaqa, not a
 * tally.
 *
 * `crescent` adds the accent sliver. The handoff notes it disappears below
 * about 26px, so it is dropped automatically under that size rather than
 * rendering as an invisible smudge — pass a size of at least 26 if you want
 * it. The 16px favicon must never carry it.
 */

const POINTS = "12,2.2 20.49,7.1 20.49,16.9 12,21.8 3.51,16.9 3.51,7.1";
const CRESCENT_MIN_SIZE = 26;

export default function Logo({ size = 26, missing = [], crescent = false, className = "", title }) {
  const dimmed = Array.isArray(missing) ? missing : [];
  const showCrescent = crescent && size >= CRESCENT_MIN_SIZE;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
    >
      <polygon
        points={POINTS}
        pathLength="60"
        strokeDasharray="7.6 2.4"
        strokeDashoffset="1.2"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      {dimmed.map((n) => (
        <polygon
          key={n}
          points={POINTS}
          pathLength="60"
          strokeDasharray="7.6 52.4"
          strokeDashoffset={1.2 - 10 * n}
          className="stroke-dim"
          strokeWidth="2.4"
        />
      ))}
      {showCrescent && (
        <g transform="translate(-0.16 -0.16) scale(0.38) rotate(-32 32 32)">
          <path
            d="M36.28 23.01A9 9 0 1 0 36.28 40.99A9.7 9.7 0 0 1 36.28 23.01Z"
            className="fill-accent"
          />
        </g>
      )}
    </svg>
  );
}
