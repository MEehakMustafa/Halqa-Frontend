/**
 * A streak, in mono because it's a number.
 *
 * No flame, no snowflake — the system carries no emoji, and a zero streak
 * doesn't need a sad icon attached to it. Weight separates a live streak from
 * a dormant one rather than hue: accent means prayed/earned/today, and a
 * historical count is none of those.
 */
export default function StreakBadge({ streak }) {
  return (
    <span className={`font-mono text-sm ${streak > 0 ? "text-ink" : "text-mute"}`}>
      {streak} day{streak === 1 ? "" : "s"}
    </span>
  );
}
