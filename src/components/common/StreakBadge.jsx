export default function StreakBadge({ streak }) {
  return (
    <span className="inline-flex items-center gap-1 font-mono text-sm text-text-primary">
      <span aria-hidden="true">{streak > 0 ? "🔥" : "❄️"}</span>
      {streak} day{streak === 1 ? "" : "s"}
    </span>
  );
}
