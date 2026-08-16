import { useEffect, useState } from "react";
import LoadingSpinner from "../common/LoadingSpinner";
import { checkInPrayer } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import {
  ALL_FIVE,
  PRAYERS_NEEDED,
  circlePrayers,
  isSinglePrayerMode,
  prayerLabel,
  windowCloseLabel,
  windowClosed,
} from "../../utils/prayer";

/**
 * The daily check-in target(s) for a circle's own page.
 *
 * Single-prayer renders one target; all-five renders five and stays visibly
 * partial until PRAYERS_NEEDED.all_five (4 of 5), mirroring the backend's
 * day-credit rule.
 *
 * Optimistic: a tap flips the target immediately and a failure rolls it back.
 * WINDOW_CLOSED is a standing state rather than a transient failure, so the
 * target simply goes quiet — it never becomes an error banner.
 *
 * The prayer is read from the circle's mode via circlePrayers(); no prayer is
 * named literally here.
 */
export default function PrayerCheckInCard({ halaqaId, prayerMode, prayersDone, timezone, onCheckedIn }) {
  const prayers = circlePrayers(prayerMode);
  const single = isSinglePrayerMode(prayerMode);

  const [done, setDone] = useState(() => new Set(prayersDone ?? []));
  const [pending, setPending] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [closed, setClosed] = useState(() => new Set(windowClosed("fajr", timezone) ? ["fajr"] : []));

  useEffect(() => {
    setDone(new Set(prayersDone ?? []));
  }, [prayersDone]);

  // catches the boundary if the page is left open across it
  useEffect(() => {
    const id = setInterval(() => {
      if (windowClosed("fajr", timezone)) {
        setClosed((c) => (c.has("fajr") ? c : new Set(c).add("fajr")));
      }
    }, 30000);
    return () => clearInterval(id);
  }, [timezone]);

  async function handleTap(prayer) {
    if (done.has(prayer) || pending.has(prayer) || closed.has(prayer)) return;
    setDone((d) => new Set(d).add(prayer));
    setPending((p) => new Set(p).add(prayer));
    setErrors((e) => ({ ...e, [prayer]: null }));
    try {
      await checkInPrayer(halaqaId, prayer);
      onCheckedIn?.();
    } catch (err) {
      setDone((d) => {
        const next = new Set(d);
        next.delete(prayer);
        return next;
      });
      if (err.response?.data?.detail?.code === "WINDOW_CLOSED") {
        setClosed((c) => new Set(c).add(prayer));
      } else {
        setErrors((e) => ({ ...e, [prayer]: apiErrorMessage(err) }));
      }
    } finally {
      setPending((p) => {
        const next = new Set(p);
        next.delete(prayer);
        return next;
      });
    }
  }

  if (prayersDone === undefined) {
    return (
      <div className="panel animate-pulse space-y-3 px-[18px] py-4">
        <div className="h-3 w-32 bg-ground" />
        <div className="h-12 bg-ground" />
      </div>
    );
  }

  const doneCount = prayers.filter((p) => done.has(p)).length;
  const needed = PRAYERS_NEEDED[prayerMode] ?? 1;
  const earned = doneCount >= needed;
  const anyError = Object.values(errors).find(Boolean);

  if (single) {
    const prayer = prayers[0];
    const label = prayerLabel(prayer);
    const isDone = done.has(prayer);
    const isClosed = closed.has(prayer);

    return (
      <div className="max-w-[560px] border-l-2 border-accent bg-raise px-[18px] py-4">
        <div className="mb-3.5 text-[10.5px] uppercase tracking-label text-mute">
          Today's check-in
        </div>
        {isClosed && !isDone ? (
          <p className="text-[12.5px] text-mute">
            {label}'s window closed at {windowCloseLabel(prayer)} your time.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => handleTap(prayer)}
            disabled={isDone || pending.has(prayer)}
            className={isDone ? "btn-quiet" : "btn-accent"}
          >
            {pending.has(prayer) ? (
              <LoadingSpinner size="sm" />
            ) : isDone ? (
              `You prayed ${label}`
            ) : (
              `I prayed ${label}`
            )}
          </button>
        )}
        {errors[prayer] && <p className="mt-2.5 text-[12.5px] text-soft">{errors[prayer]}</p>}
      </div>
    );
  }

  return (
    <div className="max-w-[560px] border-l-2 border-accent bg-raise px-[18px] py-4">
      <div className="mb-3.5 text-[10.5px] uppercase tracking-label text-mute">
        Your prayers · today
      </div>

      {ALL_FIVE.map((prayer) => {
        const isDone = done.has(prayer);
        const isClosed = closed.has(prayer);
        const isPending = pending.has(prayer);
        return (
          <div
            key={prayer}
            className="flex items-center justify-between border-b border-hair py-2.5 last:border-b-0"
          >
            <span className="text-[13.5px]">{prayerLabel(prayer)}</span>
            <button
              type="button"
              onClick={() => handleTap(prayer)}
              disabled={isDone || isPending || isClosed}
              title={isClosed && !isDone ? "This prayer's window has closed" : undefined}
              className={
                isDone
                  ? "rounded border border-accent bg-accent px-3.5 py-1.5 text-[11px] font-semibold text-accent-ink"
                  : "rounded border border-edge px-3.5 py-1.5 text-[11px] text-soft transition-colors hover:bg-ground disabled:opacity-50"
              }
            >
              {isPending ? "…" : isDone ? "Prayed" : isClosed ? "Closed" : "Mark"}
            </button>
          </div>
        );
      })}

      <p className={`mt-3.5 text-center text-[11.5px] ${earned ? "text-accent" : "text-mute"}`}>
        {doneCount} of 5 · {earned ? "day earned" : `${needed - doneCount} more to earn today`}
      </p>

      {anyError && <p className="mt-2 text-[12.5px] text-soft">{anyError}</p>}
    </div>
  );
}
