/**
 * How long the circle has held, and whether a shield is still in hand.
 *
 * Numbers take the mono face; neither streak is accent, because a historical
 * count is not prayed/earned/today — the accent stays on the states that mean
 * exactly that. No flame, no shield glyph.
 */
export default function PrayerStreaks({ circleStreak, personalStreak, shieldAvailable }) {
  return (
    <div className="panel px-[18px] py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-label text-mute">Circle streak</p>
          <p className="mt-1.5 font-mono text-2xl text-ink">
            {circleStreak}
            <span className="ml-1.5 font-sans text-[12.5px] text-mute">
              day{circleStreak === 1 ? "" : "s"}
            </span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-label text-mute">Your streak</p>
          <p className="mt-1.5 font-mono text-2xl text-ink">
            {personalStreak}
            <span className="ml-1.5 font-sans text-[12.5px] text-mute">
              day{personalStreak === 1 ? "" : "s"}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-hair pt-3">
        <p className={`text-[12.5px] ${shieldAvailable ? "text-soft" : "text-mute"}`}>
          {shieldAvailable ? "1 shield available" : "No shield left this week"}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-mute">
          One shield a week covers a missed day on its own, so a single slip doesn't
          end the run.
        </p>
      </div>
    </div>
  );
}
