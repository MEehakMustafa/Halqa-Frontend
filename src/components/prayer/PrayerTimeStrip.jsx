import { prayerLabel } from "../../utils/prayer";
import { ALL_FIVE } from "../../utils/prayer";

/**
 * Today's five times, with the circle's prayer marked.
 *
 * Accent appears in exactly two places here, both on-meaning: the label of
 * the circle's prayer ("today"), and the value once it has been prayed. Every
 * other cell is soft/mute.
 *
 * Renders nothing when the member has no location — Stage 1a deliberately
 * refuses to invent a city, and a silent strip beats plausible wrong times.
 * The caller shows the "set your city" prompt instead.
 */
export default function PrayerTimeStrip({ times, focusPrayer, prayed = false }) {
  if (!times) return null;

  function clock(iso) {
    return new Date(iso).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      timeZone: times.timezone,
    });
  }

  return (
    <div className="mb-[22px] flex max-w-[560px] items-stretch overflow-hidden rounded-sharp border border-hair">
      {ALL_FIVE.map((prayer) => {
        const isFocus = prayer === focusPrayer;
        const isDone = isFocus && prayed;
        return (
          <div
            key={prayer}
            className={`flex-1 border-r border-hair px-1.5 py-2.5 text-center last:border-r-0 ${
              isFocus ? "bg-raise" : ""
            }`}
          >
            <span
              className={`block text-[9.5px] uppercase tracking-tag ${
                isFocus ? "text-accent" : "text-mute"
              }`}
            >
              {prayerLabel(prayer)}
            </span>
            <span
              className={`mt-[3px] block font-mono text-[12.5px] ${
                isDone ? "text-accent" : isFocus ? "text-ink" : "text-soft"
              }`}
            >
              {clock(times[prayer])}
            </span>
          </div>
        );
      })}
      {times.city_label && (
        <div className="flex items-center px-3 text-[10px] uppercase tracking-tag text-mute">
          {times.city_label.split(",")[0]}
        </div>
      )}
    </div>
  );
}
