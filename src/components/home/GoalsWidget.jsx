import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StreakBadge from "../common/StreakBadge";
import CheckInButton from "../goals/CheckInButton";
import { getMyGoals, getGoalStats, checkInGoal } from "../../api/goals";
import { apiErrorMessage } from "../../api/client";

export default function GoalsWidget() {
  const [goals, setGoals] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const list = await getMyGoals(1, 3);
        const stats = await Promise.all(list.map((g) => getGoalStats(g.id)));
        setGoals(list.map((g, i) => ({ ...g, ...stats[i] })));
      } catch (err) {
        setError(apiErrorMessage(err));
      }
    })();
  }, []);

  async function handleCheckIn(goal, note) {
    await checkInGoal(goal.id, note);
    const fresh = await getGoalStats(goal.id);
    setGoals((gs) => gs.map((g) => (g.id === goal.id ? { ...g, ...fresh } : g)));
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          My active goals
        </h2>
        <Link to="/goals" className="text-xs text-primary hover:text-primary-hover">
          View all
        </Link>
      </div>

      {error && <p className="text-sm text-error">{error}</p>}
      {!goals && !error && (
        <div className="animate-pulse space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-4 rounded bg-raised" style={{ width: `${90 - i * 20}%` }} />
          ))}
        </div>
      )}
      {goals?.length === 0 && (
        <p className="text-sm text-text-muted">
          No goals yet.{" "}
          <Link to="/goals" className="text-primary hover:text-primary-hover">
            Set your first one
          </Link>
        </p>
      )}

      <ul className="space-y-3">
        {goals?.map((goal) => (
          <li key={goal.id} className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{goal.title}</p>
              <StreakBadge streak={goal.current_streak} />
            </div>
            <CheckInButton
              checkedIn={goal.checked_in_today}
              onCheckIn={(note) => handleCheckIn(goal, note)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
