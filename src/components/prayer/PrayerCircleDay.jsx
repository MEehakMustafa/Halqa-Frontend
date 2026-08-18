import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PrayerMemberGrid from "./PrayerMemberGrid";
import PrayerStreaks from "./PrayerStreaks";
import LoadingSpinner from "../common/LoadingSpinner";
import { checkInPrayer } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import {
  ALL_FIVE,
  PRAYERS_NEEDED,
  circlePrayers,
  isSinglePrayerMode,
  nextActionablePrayer,
  prayerLabel,
  rosterLine,
  windowCloseLabel,
  windowClosed,
} from "../../utils/prayer";

/**
 * One circle's prayer day — check-in state, roster, streaks — in two render
 * modes that share one source of truth for the check-in logic, so a tap
 * behaves identically wherever it happens.
 *
 * `compact` (Home, one row per circle): circle name, the roster-line
 * narrative as "today's state", and a single check-in button when there is
 * still something to mark. No roster listing, no streak panel — those
 * belong to the full view a tap into the circle leads to.
 *
 * `full` (HalaqaDetail's Prayer tab): the check-in target(s), the complete
 * roster (PrayerMemberGrid), and the streak/shield panel (PrayerStreaks) —
 * unchanged from what the Prayer tab already showed before this component
 * existed. No circle-name header here; the page itself already has one.
 *
 * The prayer is always read from the circle's mode via circlePrayers(); no
 * prayer is ever named literally, in either mode.
 */
export default function PrayerCircleDay({
  halaqa,
  dayState,
  currentUserId,
  timezone,
  onCheckedIn,
  mode = "full",
}) {
  const prayers = circlePrayers(halaqa.prayer_mode); // array; only iterated, never a hook dep
  const single = isSinglePrayerMode(halaqa.prayer_mode);
  const singlePrayer = single ? prayers[0] : null; // stable string — safe as a hook dep
  const needed = PRAYERS_NEEDED[halaqa.prayer_mode] ?? 1;

  const me = dayState.members.find((m) => m.user_id === currentUserId);
  const others = dayState.members.filter((m) => m.user_id !== currentUserId);

  const [done, setDone] = useState(
    () => new Set(single ? (me?.checked_in ? [singlePrayer] : []) : me?.prayers ?? [])
  );
  const [pending, setPending] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [closed, setClosed] = useState(() => new Set(windowClosed("fajr", timezone) ? ["fajr"] : []));

  useEffect(() => {
    setDone(new Set(single ? (me?.checked_in ? [singlePrayer] : []) : me?.prayers ?? []));
  }, [single, singlePrayer, me?.checked_in, me?.prayers]);

  // catches the window boundary if the page is left open across it
  useEffect(() => {
    const id = setInterval(() => {
      if (windowClosed("fajr", timezone)) {
        setClosed((c) => (c.has("fajr") ? c : new Set(c).add("fajr")));
      }
    }, 30000);
    return () => clearInterval(id);
  }, [timezone]);

  const doneCount = prayers.filter((p) => done.has(p)).length;
  const earned = doneCount >= needed || Boolean(me?.shielded);

  async function handleCheckIn(prayer) {
    if (!prayer || done.has(prayer) || pending.has(prayer) || closed.has(prayer)) return;
    setDone((d) => new Set(d).add(prayer)); // optimistic
    setPending((p) => new Set(p).add(prayer));
    setErrors((e) => ({ ...e, [prayer]: null }));
    try {
      await checkInPrayer(halaqa.id, prayer);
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

  const line = useMemo(
    () =>
      rosterLine({
        prayedNames: others.filter((m) => m.checked_in || m.shielded).map((m) => m.name),
        waitingNames: others.filter((m) => !m.checked_in && !m.shielded).map((m) => m.name),
        meDone: earned,
        // structurally false for all_five — see dayWindowClosed
        windowClosed: single && closed.has(singlePrayer),
      }),
    [others, earned, single, closed, singlePrayer]
  );

  if (mode === "compact") {
    const actionPrayer = single ? singlePrayer : nextActionablePrayer(ALL_FIVE, done, closed);
    const showButton = !earned && actionPrayer && !closed.has(actionPrayer);
    const isPending = actionPrayer ? pending.has(actionPrayer) : false;

    return (
      <div className="max-w-[560px]">
        <div className="flex items-baseline justify-between gap-3">
          <Link
            to={`/halaqas/${halaqa.id}`}
            className="font-serif text-[15px] text-ink transition-colors hover:text-soft"
          >
            {halaqa.name}
          </Link>
          {dayState.circle_streak > 0 && (
            <span className="shrink-0 font-mono text-[11px] text-mute">
              {dayState.circle_streak} day{dayState.circle_streak === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <p className="mt-1 text-[13px] leading-[1.5] text-soft">
          <b className="font-semibold text-ink">{line.lead}</b> {line.rest}
        </p>

        {showButton && (
          <button
            type="button"
            onClick={() => handleCheckIn(actionPrayer)}
            disabled={isPending}
            className="mt-2.5 rounded bg-accent px-4 py-1.5 text-[12.5px] font-semibold tracking-[0.01em] text-accent-ink transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60"
          >
            {isPending ? <LoadingSpinner size="sm" /> : `I prayed ${prayerLabel(actionPrayer)}`}
          </button>
        )}

        {actionPrayer && errors[actionPrayer] && (
          <p className="mt-1.5 text-[11.5px] text-soft">{errors[actionPrayer]}</p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[560px] space-y-6">
      <div className="border-l-2 border-accent bg-raise px-[18px] py-4">
        {single ? (
          <>
            <div className="mb-3.5 text-[10.5px] uppercase tracking-label text-mute">
              Today's check-in
            </div>
            {closed.has(singlePrayer) && !done.has(singlePrayer) ? (
              <p className="text-[12.5px] text-mute">
                {prayerLabel(singlePrayer)}'s window closed at {windowCloseLabel(singlePrayer)} your
                time.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => handleCheckIn(singlePrayer)}
                disabled={done.has(singlePrayer) || pending.has(singlePrayer)}
                className={done.has(singlePrayer) ? "btn-quiet" : "btn-accent"}
              >
                {pending.has(singlePrayer) ? (
                  <LoadingSpinner size="sm" />
                ) : done.has(singlePrayer) ? (
                  `You prayed ${prayerLabel(singlePrayer)}`
                ) : (
                  `I prayed ${prayerLabel(singlePrayer)}`
                )}
              </button>
            )}
            {errors[singlePrayer] && (
              <p className="mt-2.5 text-[12.5px] text-soft">{errors[singlePrayer]}</p>
            )}
          </>
        ) : (
          <>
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
                    onClick={() => handleCheckIn(prayer)}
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
            {Object.values(errors).find(Boolean) && (
              <p className="mt-2 text-[12.5px] text-soft">{Object.values(errors).find(Boolean)}</p>
            )}
          </>
        )}
      </div>

      <PrayerMemberGrid
        members={dayState.members}
        currentUserId={currentUserId}
        prayerMode={halaqa.prayer_mode}
        timezone={timezone}
      />

      <PrayerStreaks
        circleStreak={dayState.circle_streak}
        personalStreak={dayState.personal_streak}
        shieldAvailable={dayState.shield_available}
      />
    </div>
  );
}
