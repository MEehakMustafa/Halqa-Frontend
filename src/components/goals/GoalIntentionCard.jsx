import { useCallback, useEffect, useState } from "react";
import GoalTracker from "./GoalTracker";
import CardMenu from "../common/CardMenu";
import { getGoalCheckins, getGoalStats, checkInGoal } from "../../api/goals";
import { apiErrorMessage } from "../../api/client";

const MS_PER_DAY = 86_400_000;

/** A date's YYYY-MM-DD on a given IANA clock. en-CA formats in that order. */
function localKey(date, timezone) {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: timezone });
}

function daysBetween(aKey, bKey) {
  return Math.round((Date.parse(bKey) - Date.parse(aKey)) / MS_PER_DAY);
}

/**
 * One intention, with its whole run laid out.
 *
 * Everyone tracking the goal marks their own day: a shared halaqa goal is
 * joined by every member (each with their own streak), so `canCheckIn` is
 * true for any participant. Only the owner sees the edit/delete menu.
 */
export default function GoalIntentionCard({ goal, halaqaName, isOwner, canCheckIn = isOwner, timezone, onEdit, onDelete }) {
  const [checkinKeys, setCheckinKeys] = useState(null);
  const [stats, setStats] = useState(null);
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const [rows, s] = await Promise.all([getGoalCheckins(goal.id), getGoalStats(goal.id)]);
      setCheckinKeys(rows.map((r) => r.date));
      setStats(s);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }, [goal.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleMark() {
    setMarking(true);
    setError(null);
    try {
      await checkInGoal(goal.id);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setMarking(false);
    }
  }

  const startKey = localKey(goal.created_at, timezone);
  const todayKey = localKey(new Date(), timezone);
  const elapsed = daysBetween(startKey, todayKey) + 1; // day 1 is the start day
  // an open-ended goal has no finish line to draw, so the grid runs to today
  const totalDays = goal.target_days ?? Math.max(elapsed, 1);

  const kept = checkinKeys?.length ?? 0;
  const missed = checkinKeys ? Math.max(elapsed - 1 - kept + (stats?.checked_in_today ? 1 : 0), 0) : 0;
  const doneToday = Boolean(stats?.checked_in_today);

  return (
    <div className="panel mb-3 max-w-[560px] px-[18px] py-4">
      <div className="mb-3.5 flex items-start justify-between gap-3.5">
        <div className="min-w-0">
          <div className="font-serif text-[15px] text-ink">{goal.title}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-mute">
            {halaqaName && (
              <span className="rounded-sm border border-edge px-1.5 py-px text-[10px] text-soft">
                {halaqaName}
              </span>
            )}
            <span>
              {isOwner ? "" : `${goal.owner_name} · `}
              Day {Math.max(elapsed, 1)}
              {goal.target_days ? ` of ${goal.target_days}` : ""}
            </span>
            {goal.reminder_time && (
              <span className="text-[10px] text-soft">Reminder {goal.reminder_time}</span>
            )}
          </div>
        </div>

        {(canCheckIn || isOwner) && (
          <div className="flex flex-none items-start gap-1.5">
            {canCheckIn && (
              <button
                type="button"
                onClick={handleMark}
                disabled={doneToday || marking}
                className={
                  doneToday
                    ? "cursor-default rounded border border-edge px-4 py-2 text-[11.5px] text-mute"
                    : "rounded bg-accent px-4 py-2 text-[11.5px] font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
                }
              >
                {marking ? "Marking…" : doneToday ? "Kept today" : "Mark today"}
              </button>
            )}
            {isOwner && (
              <CardMenu
                canEdit
                canDelete
                label="Goal options"
                onEdit={() => onEdit?.(goal)}
                onDelete={() => onDelete?.(goal)}
              />
            )}
          </div>
        )}
      </div>

      {checkinKeys && (
        <GoalTracker
          startKey={startKey}
          todayKey={todayKey}
          totalDays={totalDays}
          checkinKeys={checkinKeys}
        />
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3.5 text-[10.5px] text-mute">
        <span>
          <i className="mr-1.5 inline-block h-2 w-2 rounded-sm border border-accent bg-accent align-[-1px]" />
          Kept · {kept}
        </span>
        <span>
          <i className="mr-1.5 inline-block h-2 w-2 rounded-sm border border-lapse bg-lapse align-[-1px]" />
          Missed · {missed}
        </span>
        {stats && (
          <span className="ml-auto text-soft">
            Best run: {stats.longest_streak} day{stats.longest_streak === 1 ? "" : "s"}
            {stats.current_streak > 0 && stats.current_streak === stats.longest_streak
              ? " — running now"
              : ""}
          </span>
        )}
      </div>

      {error && <p className="mt-2 text-[11.5px] text-soft">{error}</p>}
    </div>
  );
}
