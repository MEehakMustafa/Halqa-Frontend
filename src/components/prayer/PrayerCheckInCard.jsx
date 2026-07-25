import { useEffect, useState } from "react";
import LoadingSpinner from "../common/LoadingSpinner";
import { checkInPrayer } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";

const PRAYER_LABELS = { fajr: "Fajr", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" };
const ALL_FIVE = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
// mirrors the backend's PRAYERS_NEEDED — all_five credits the day at 4-of-5,
// not a literal 5-of-5, so a single slip after Fajr's window closes doesn't
// make the day unwinnable
const PRAYERS_NEEDED = { fajr_only: 1, all_five: 4 };

/** Mirrors the backend's FAJR_CLOSE = 09:00 on the member's own clock. */
function fajrWindowClosed(tz) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h * 60 + m >= 9 * 60;
  } catch {
    return false;
  }
}

/**
 * The daily check-in tap target(s). fajr_only renders one large target;
 * all_five renders five independently-tappable targets and stays visibly
 * "partial" until all five are done (the BINDING all-or-nothing rule for
 * checked_in lives on the backend — this is just making that legible).
 *
 * Optimistic: a tap flips the target immediately; a failed request rolls
 * it back and shows a message. WINDOW_CLOSED is treated as a standing
 * (not transient) state — the target stays disabled with plain copy,
 * never a red error banner.
 */
export default function PrayerCheckInCard({ halaqaId, prayerMode, prayersDone, timezone, onCheckedIn }) {
  const prayers = prayerMode === "fajr_only" ? ["fajr"] : ALL_FIVE;
  const [done, setDone] = useState(() => new Set(prayersDone ?? []));
  const [pending, setPending] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [closed, setClosed] = useState(() => (fajrWindowClosed(timezone) ? new Set(["fajr"]) : new Set()));

  useEffect(() => {
    setDone(new Set(prayersDone ?? []));
  }, [prayersDone]);

  // catches the 9:00 boundary if the card is left open across it
  useEffect(() => {
    const id = setInterval(() => {
      if (fajrWindowClosed(timezone)) {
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
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 rounded bg-raised" />
          <div className="h-16 rounded-xl bg-raised" />
        </div>
      </div>
    );
  }

  const doneCount = prayers.filter((p) => done.has(p)).length;
  const needed = PRAYERS_NEEDED[prayerMode];
  const dayCredited = doneCount >= needed;
  const anyError = Object.values(errors).find(Boolean);

  if (prayerMode === "fajr_only") {
    const prayer = "fajr";
    const isDone = done.has(prayer);
    const isClosed = closed.has(prayer);
    return (
      <div
        className={`rounded-2xl border p-5 transition ${
          isDone ? "border-success/40 bg-success/5" : "border-border bg-surface"
        }`}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Today's check-in
        </h2>
        {isClosed && !isDone ? (
          <p className="mt-4 rounded-xl bg-raised px-4 py-6 text-center text-sm text-text-secondary">
            Fajr check-in closed at 9:00 AM your time.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => handleTap(prayer)}
            disabled={isDone || pending.has(prayer)}
            className={`mt-4 flex min-h-[96px] w-full flex-col items-center justify-center gap-1 rounded-xl text-lg font-semibold transition disabled:cursor-default ${
              isDone
                ? "bg-success/15 text-success"
                : "bg-primary text-background hover:bg-primary-hover active:scale-[0.99]"
            }`}
          >
            {pending.has(prayer) ? <LoadingSpinner size="md" /> : isDone ? "✓ Fajr checked in" : "Did you pray Fajr?"}
          </button>
        )}
        {errors[prayer] && <p className="mt-2 text-sm text-error">{errors[prayer]}</p>}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        dayCredited ? "border-success/40 bg-success/5" : "border-border bg-surface"
      }`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Today's check-in
        </h2>
        <span className={`text-xs font-medium ${dayCredited ? "text-success" : "text-text-secondary"}`}>
          {dayCredited ? "✓ Day counted" : `${doneCount}/${prayers.length} today (${needed} needed)`}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {prayers.map((prayer) => {
          const isDone = done.has(prayer);
          const isClosed = closed.has(prayer);
          const isPending = pending.has(prayer);
          return (
            <button
              key={prayer}
              type="button"
              onClick={() => handleTap(prayer)}
              disabled={isDone || isPending || isClosed}
              title={isClosed ? `${PRAYER_LABELS[prayer]} check-in closed at 9:00 AM your time` : undefined}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border text-xs font-medium transition disabled:cursor-default ${
                isDone
                  ? "border-success/40 bg-success/15 text-success"
                  : isClosed
                  ? "border-border bg-raised text-text-muted"
                  : "border-border bg-raised text-text-secondary hover:border-primary/40 hover:text-text-primary active:scale-[0.97]"
              }`}
            >
              {isPending ? <LoadingSpinner size="sm" /> : <span aria-hidden="true">{isDone ? "✓" : isClosed ? "—" : ""}</span>}
              <span>{PRAYER_LABELS[prayer]}</span>
            </button>
          );
        })}
      </div>
      {closed.has("fajr") && !done.has("fajr") && (
        <p className="mt-3 text-xs text-text-secondary">Fajr check-in closed at 9:00 AM your time.</p>
      )}
      {anyError && <p className="mt-2 text-sm text-error">{anyError}</p>}
    </div>
  );
}
