import { useEffect, useMemo, useState } from "react";
import RosterRow from "./RosterRow";
import { checkInPrayer } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import {
  ALL_FIVE,
  PRAYERS_NEEDED,
  dayWindowClosed,
  prayerLabel,
  windowClosed,
} from "../../utils/prayer";

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

function countWord(n) {
  return COUNT_WORDS[n] ?? String(n);
}

/**
 * An all-five circle's day.
 *
 * Others show only "Day earned" or "Not yet" — never their per-prayer
 * detail, which the API deliberately withholds anyway (prayers is populated
 * only on the caller's own entry). Your own five are markable here.
 *
 * The day flips to earned at 4 of 5, not 5 of 5: with per-prayer windows,
 * requiring all five makes the day unwinnable the moment Fajr's window
 * closes unmarked, which removes any reason to keep checking in after 9am.
 */
export default function AllFiveCircle({
  halaqa,
  dayState,
  currentUserId,
  timezone,
  onCheckedIn,
}) {
  const needed = PRAYERS_NEEDED.all_five;

  const me = dayState.members.find((m) => m.user_id === currentUserId);
  const others = dayState.members.filter((m) => m.user_id !== currentUserId);

  const [done, setDone] = useState(() => new Set(me?.prayers ?? []));
  const [pending, setPending] = useState(new Set());
  const [closed, setClosed] = useState(() => new Set(windowClosed("fajr", timezone) ? ["fajr"] : []));
  const [error, setError] = useState(null);

  useEffect(() => {
    setDone(new Set(me?.prayers ?? []));
  }, [me?.prayers]);

  useEffect(() => {
    const id = setInterval(() => {
      if (windowClosed("fajr", timezone)) {
        setClosed((c) => (c.has("fajr") ? c : new Set(c).add("fajr")));
      }
    }, 30000);
    return () => clearInterval(id);
  }, [timezone]);

  const doneCount = useMemo(() => ALL_FIVE.filter((p) => done.has(p)).length, [done]);
  const earned = doneCount >= needed;
  // structurally false for all_five (the day closes at local midnight, which
  // is also when it stops being today) — asked anyway so both modes share one
  // source of truth for the closed state
  const dayClosed = dayWindowClosed(halaqa.prayer_mode, timezone);

  async function mark(prayer) {
    if (done.has(prayer) || pending.has(prayer) || closed.has(prayer)) return;
    setDone((d) => new Set(d).add(prayer)); // optimistic
    setPending((p) => new Set(p).add(prayer));
    setError(null);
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
        setError(apiErrorMessage(err));
      }
    } finally {
      setPending((p) => {
        const next = new Set(p);
        next.delete(prayer);
        return next;
      });
    }
  }

  return (
    <section>
      <h1 className="font-serif text-[23px] leading-tight">{halaqa.name}</h1>
      <p className="mb-[22px] mt-0.5 text-[12.5px] text-mute">
        {countWord(dayState.member_count)} of you · all five prayers · {needed} of 5 earns the day
      </p>

      <h2 className="mb-2.5 text-[10px] uppercase tracking-label text-mute">Today</h2>

      <div className="max-w-[560px]">
        {others.map((m) => (
          <RosterRow
            key={m.user_id}
            name={m.name}
            prayed={m.checked_in || m.shielded}
            shielded={m.shielded}
            windowClosed={dayClosed}
            // all-five words the same three states differently; the closed
            // wording is shared so it can't drift between the two modes
            labels={{ prayed: "Day earned", waiting: "Not yet" }}
            // no sub-line for others here: the prototype shows their progress
            // ("2 of 5 so far"), but per-prayer detail for anyone but the
            // caller is deliberately absent from the API and must stay that way
          />
        ))}
      </div>

      {/* your own five */}
      <div className="mt-5 max-w-[560px] border-l-2 border-accent bg-raise px-[18px] py-4">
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
                onClick={() => mark(prayer)}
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
          {doneCount} of 5 ·{" "}
          {earned ? "day earned" : `${needed - doneCount} more to earn today`}
        </p>

        {error && <p className="mt-2 text-[12.5px] text-soft">{error}</p>}
      </div>

      <div className="mt-[22px] flex max-w-[560px] gap-[22px] text-[11px] text-mute">
        <span>
          {dayState.circle_streak > 0
            ? `Circle held ${dayState.circle_streak} day${dayState.circle_streak === 1 ? "" : "s"}`
            : "The circle hasn't started a run yet"}
          {dayState.personal_streak > 0 ? ` · your longest, ${dayState.personal_streak}` : ""}
        </span>
        <span className="text-soft">
          {dayState.shield_available ? "1 shield available" : "No shield left this week"}
        </span>
      </div>
    </section>
  );
}
