import { useEffect, useMemo, useState } from "react";
import RosterRow from "./RosterRow";
import LoadingSpinner from "../common/LoadingSpinner";
import { checkInPrayer } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import {
  circlePrayers,
  prayerLabel,
  rosterLine,
  windowCloseLabel,
  windowClosed,
} from "../../utils/prayer";

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

function countWord(n) {
  return COUNT_WORDS[n] ?? String(n);
}

/**
 * A single-prayer circle's day: who is up, who is still waiting, and the one
 * thing you can do about it.
 *
 * The prayer is read from the circle's mode via circlePrayers() — it is never
 * named literally here, so generalising fajr_only to any single prayer needs
 * no change in this file.
 */
export default function SinglePrayerCircle({
  halaqa,
  dayState,
  currentUserId,
  timezone,
  onCheckedIn,
}) {
  const prayer = circlePrayers(halaqa.prayer_mode)[0];
  const label = prayerLabel(prayer);

  const me = dayState.members.find((m) => m.user_id === currentUserId);
  const others = dayState.members.filter((m) => m.user_id !== currentUserId);

  const [done, setDone] = useState(Boolean(me?.checked_in));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [prayedAt, setPrayedAt] = useState(null); // only known for this session
  const [closed, setClosed] = useState(() => windowClosed(prayer, timezone));

  useEffect(() => {
    setDone(Boolean(me?.checked_in));
  }, [me?.checked_in]);

  // catches the window boundary if the page is left open across it
  useEffect(() => {
    const id = setInterval(() => setClosed(windowClosed(prayer, timezone)), 30000);
    return () => clearInterval(id);
  }, [prayer, timezone]);

  const line = useMemo(
    () =>
      rosterLine({
        prayedNames: others.filter((m) => m.checked_in || m.shielded).map((m) => m.name),
        waitingNames: others.filter((m) => !m.checked_in && !m.shielded).map((m) => m.name),
        meDone: done || Boolean(me?.shielded),
        windowClosed: closed,
      }),
    [others, done, me?.shielded, closed]
  );

  async function handleCheckIn() {
    if (done || pending || closed) return;
    setDone(true); // optimistic
    setPending(true);
    setError(null);
    try {
      const row = await checkInPrayer(halaqa.id, prayer);
      if (row?.checked_at) setPrayedAt(row.checked_at);
      onCheckedIn?.();
    } catch (err) {
      setDone(false);
      if (err.response?.data?.detail?.code === "WINDOW_CLOSED") {
        setClosed(true);
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setPending(false);
    }
  }

  const prayedClock = prayedAt
    ? new Date(prayedAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        timeZone: timezone,
      })
    : null;

  return (
    <section>
      <h1 className="font-serif text-[23px] leading-tight">{halaqa.name}</h1>
      <p className="mb-[22px] mt-0.5 text-[12.5px] text-mute">
        {countWord(dayState.member_count)} of you · {label} · window closes{" "}
        {windowCloseLabel(prayer)}
      </p>

      <h2 className="mb-2.5 text-[10px] uppercase tracking-label text-mute">Today</h2>

      <div className="max-w-[560px]">
        {others.map((m) => (
          <RosterRow
            key={m.user_id}
            name={m.name}
            // a shielded day is covered for the circle, so it reads as up —
            // the "shield used" tag is what keeps that honest rather than
            // implying they prayed
            prayed={m.checked_in || m.shielded}
            shielded={m.shielded}
            windowClosed={closed}
            // once the window has shut, "Not yet" implies a chance that no
            // longer exists — the state alone carries it
            detail={m.checked_in || m.shielded || closed ? null : "Not yet"}
          />
        ))}
        {me && (
          <RosterRow
            name={`${me.name} (you)`}
            // same rule as everyone else: a shield covers the day, so the row
            // must not read "Waiting / Not yet" next to a "shield used" tag
            prayed={done || me.shielded}
            shielded={me.shielded}
            windowClosed={closed}
            detail={
              done
                ? prayedClock
                  ? `Prayed ${prayedClock}`
                  : null
                : me.shielded || closed
                ? null
                : "Not yet"
            }
          />
        )}
      </div>

      {/* your action panel */}
      <div className="mt-5 max-w-[560px] border-l-2 border-accent bg-raise px-[18px] py-4">
        <p className="mb-3.5 text-[13.5px] leading-[1.55] text-soft">
          <b className="font-semibold text-ink">{line.lead}</b> {line.rest}
        </p>

        {closed && !done ? (
          <p className="text-[12.5px] text-mute">
            {label}'s window closed at {windowCloseLabel(prayer)} your time.
          </p>
        ) : (
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={done || pending}
            className={
              done
                ? "cursor-default rounded border border-edge px-[26px] py-3 text-sm text-mute"
                : "rounded bg-accent px-[26px] py-3 text-sm font-semibold tracking-[0.01em] text-accent-ink transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60"
            }
          >
            {pending ? (
              <LoadingSpinner size="sm" />
            ) : done ? (
              prayedClock ? `You prayed ${label} · ${prayedClock}` : `You prayed ${label}`
            ) : (
              `I prayed ${label}`
            )}
          </button>
        )}

        {error && <p className="mt-2.5 text-[12.5px] text-soft">{error}</p>}
      </div>

      <div className="mt-[22px] flex max-w-[560px] gap-[22px] text-[11px] text-mute">
        <span>
          {dayState.circle_streak > 0
            ? `Circle has held ${dayState.circle_streak} day${
                dayState.circle_streak === 1 ? "" : "s"
              } together`
            : "The circle hasn't started a run yet"}
        </span>
        <span className="text-soft">
          {dayState.shield_available ? "1 shield available" : "No shield left this week"}
        </span>
      </div>
    </section>
  );
}
