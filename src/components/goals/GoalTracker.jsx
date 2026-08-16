/**
 * The full-duration day grid testers asked for.
 *
 * A goal with target_days = 40 renders 40 cells, not a rolling window — the
 * point is that a day missed early stays visible for the whole run instead
 * of scrolling out of sight.
 *
 * Cell states: kept, lapsed (a past day with no check-in), and untouched
 * (a day still ahead). The prototype also shows a "shielded" state, which
 * this deliberately omits: shields exist only for prayer circles
 * (shield_usages is keyed by halaqa), so a goal can never have one. Adding
 * a grey cell that can never appear would be decoration pretending to be
 * data.
 *
 * Accent marks kept days — earned — which is exactly what the colour means.
 * Today is a ring, not a fill, so an unkept today doesn't read as kept.
 */

const MS_PER_DAY = 86_400_000;

function toKey(d) {
  return d.toISOString().slice(0, 10);
}

/** Day index of `date` relative to `start`, both as YYYY-MM-DD strings. */
function dayIndex(startKey, key) {
  return Math.round((Date.parse(key) - Date.parse(startKey)) / MS_PER_DAY);
}

export default function GoalTracker({ startKey, todayKey, totalDays, checkinKeys }) {
  const kept = new Set(checkinKeys);
  const todayIdx = dayIndex(startKey, todayKey);

  const cells = [];
  for (let i = 0; i < totalDays; i++) {
    const key = toKey(new Date(Date.parse(startKey) + i * MS_PER_DAY));
    const isKept = kept.has(key);
    const isToday = i === todayIdx;
    const isPast = i < todayIdx;

    let tone = "border-edge"; // still ahead
    if (isKept) tone = "bg-accent border-accent";
    else if (isPast) tone = "border-lapse";

    cells.push(
      <span
        key={key}
        title={`Day ${i + 1} — ${isKept ? "kept" : isPast ? "not kept" : isToday ? "today" : "upcoming"}`}
        className={`relative h-3.5 w-3.5 rounded-sm border ${tone} ${
          isToday ? "ring-1 ring-accent ring-offset-0" : ""
        }`}
      >
        {!isKept && isPast && (
          <span className="absolute inset-1 rounded-[1px] bg-lapse" aria-hidden="true" />
        )}
      </span>
    );
  }

  return <div className="flex flex-wrap gap-[3px]">{cells}</div>;
}
