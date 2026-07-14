import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StreakBadge from "../common/StreakBadge";
import CheckInButton from "./CheckInButton";
import { getGoalStats, checkInGoal } from "../../api/goals";
import { apiErrorMessage } from "../../api/client";

export default function GoalCard({ goal, isOwner, halaqaName, showMenu, onEdit, onDelete }) {
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const loadStats = useCallback(() => {
    getGoalStats(goal.id)
      .then((s) => { setStats(s); setStatsError(null); })
      .catch((err) => setStatsError(apiErrorMessage(err)));
  }, [goal.id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  async function handleCheckIn(note) {
    await checkInGoal(goal.id, note);
    loadStats();
  }

  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">
            {goal.title}
            {goal.edited_at && (
              <span className="ml-2 text-xs font-normal text-text-muted">edited</span>
            )}
          </h3>
          {goal.description && (
            <p className="truncate text-sm text-text-secondary">{goal.description}</p>
          )}
        </div>

        {showMenu && (
          <div className="relative shrink-0">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg px-2 py-0.5 text-lg leading-none text-text-muted transition hover:bg-raised hover:text-text-primary"
              aria-label="Goal options"
            >
              ⋯
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-border bg-raised py-1 shadow-lg shadow-black/40">
                  <button
                    onClick={() => { setMenuOpen(false); onEdit(goal); }}
                    className="block w-full px-4 py-2.5 text-left text-sm transition hover:bg-surface"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); onDelete(goal); }}
                    className="block w-full px-4 py-2.5 text-left text-sm text-error transition hover:bg-surface"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {stats ? (
          <StreakBadge streak={stats.current_streak} />
        ) : statsError ? (
          <span className="text-xs text-error">{statsError}</span>
        ) : (
          <span className="h-4 w-16 animate-pulse rounded bg-raised" />
        )}
        {goal.halaqa_id && halaqaName && (
          <Link
            to={`/halaqas/${goal.halaqa_id}`}
            className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary transition hover:bg-primary/20"
          >
            🔵 {halaqaName}
          </Link>
        )}
      </div>

      {goal.target_days && stats && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${Math.min(100, Math.round((stats.completion_rate ?? 0) * 100))}%` }}
            />
          </div>
          <p className="mt-1 font-mono text-xs text-text-muted">
            {stats.total_checkins} / {goal.target_days} days
          </p>
        </div>
      )}

      <div className="mt-4 flex min-h-[36px] items-center">
        {isOwner ? (
          stats && (
            <CheckInButton checkedIn={stats.checked_in_today} onCheckIn={handleCheckIn} />
          )
        ) : (
          <p className="text-xs text-text-muted">{goal.owner_name}'s goal</p>
        )}
      </div>
    </div>
  );
}
