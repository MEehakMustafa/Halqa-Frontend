import StreakBadge from "../common/StreakBadge";

export default function PrayerStreaks({ circleStreak, personalStreak, shieldAvailable }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Circle streak</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-text-primary">{circleStreak}</span>
            <span className="text-sm text-text-secondary">
              day{circleStreak === 1 ? "" : "s"} <span aria-hidden="true">🔥</span>
            </span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Your streak</p>
          <div className="mt-1">
            <StreakBadge streak={personalStreak} />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-raised px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden="true">🛡</span>
          <span className={`text-sm font-medium ${shieldAvailable ? "text-text-primary" : "text-text-muted"}`}>
            {shieldAvailable ? "Shield available" : "Shield used this week"}
          </span>
        </div>
        <p className="mt-1 text-xs text-text-secondary">
          One shield per week covers a missed day automatically, so your streak doesn't break.
        </p>
      </div>
    </div>
  );
}
