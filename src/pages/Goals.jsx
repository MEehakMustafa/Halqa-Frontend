import { useEffect, useMemo, useState } from "react";
import GoalCard from "../components/goals/GoalCard";
import GoalModal from "../components/goals/GoalModal";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { SkeletonGrid } from "../components/common/Skeleton";
import { getMyGoals, deleteGoal } from "../api/goals";
import { getMyHalaqas, getHalaqaGoals } from "../api/halaqas";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

export default function Goals() {
  const user = useAuthStore((s) => s.user);

  const [myGoals, setMyGoals] = useState(null);
  const [myError, setMyError] = useState(null);
  const [halaqas, setHalaqas] = useState([]);
  const [tracked, setTracked] = useState(null);
  const [trackedError, setTrackedError] = useState(null);

  // undefined = closed, null = create, object = edit
  const [modalGoal, setModalGoal] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    getMyGoals(1, 100).then(setMyGoals).catch((err) => setMyError(apiErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!user) return; // wait for /me so we can exclude our own goals
    (async () => {
      try {
        const mine = await getMyHalaqas(1, 50);
        setHalaqas(mine);
        const perHalaqa = await Promise.all(
          mine.map((h) =>
            getHalaqaGoals(h.id, 1, 50).then((gs) =>
              gs.map((g) => ({ ...g, halaqaName: h.name }))
            )
          )
        );
        setTracked(perHalaqa.flat().filter((g) => g.user_id !== user.id));
      } catch (err) {
        setTrackedError(apiErrorMessage(err));
      }
    })();
  }, [user]);

  const halaqaNames = useMemo(
    () => Object.fromEntries(halaqas.map((h) => [h.id, h.name])),
    [halaqas]
  );

  function handleSaved(goal, wasEdit) {
    setMyGoals((gs) => (wasEdit ? gs.map((g) => (g.id === goal.id ? goal : g)) : [goal, ...gs]));
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteGoal(deleteTarget.id);
      setMyGoals((gs) => gs.filter((g) => g.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-6">
      {/* ── My Goals ── */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">My Goals</h2>
          <button
            onClick={() => setModalGoal(null)}
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-background transition hover:bg-primary-hover"
          >
            Add Goal
          </button>
        </div>

        {myError && <ErrorMessage message={myError} />}
        {!myGoals && !myError && <SkeletonGrid count={3} lines={3} />}
        {myGoals?.length === 0 && (
          <EmptyState
            icon="🎯"
            message="No goals yet."
            action={
              <button
                onClick={() => setModalGoal(null)}
                className="text-sm font-medium text-primary transition hover:text-primary-hover"
              >
                Set your first intention →
              </button>
            }
          />
        )}
        {myGoals?.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                isOwner
                showMenu
                halaqaName={halaqaNames[goal.halaqa_id]}
                onEdit={(g) => setModalGoal(g)}
                onDelete={(g) => { setDeleteError(null); setDeleteTarget(g); }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Halaqa goals I'm tracking ── */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Halaqa Goals I'm Tracking</h2>
        {trackedError && <ErrorMessage message={trackedError} />}
        {!tracked && !trackedError && <SkeletonGrid count={3} lines={3} />}
        {tracked?.length === 0 && (
          <EmptyState icon="🤝" message="Goals shared in your halaqas will appear here." />
        )}
        {tracked?.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracked.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                isOwner={false}
                showMenu={false}
                halaqaName={goal.halaqaName}
              />
            ))}
          </div>
        )}
      </section>

      <GoalModal
        isOpen={modalGoal !== undefined}
        onClose={() => setModalGoal(undefined)}
        onSaved={handleSaved}
        goal={modalGoal ?? null}
        halaqas={halaqas}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete goal"
      >
        <p className="text-sm text-text-secondary">
          Delete <span className="font-semibold text-text-primary">{deleteTarget?.title}</span>?
          This removes all check-ins too.
        </p>
        <ErrorMessage message={deleteError} />
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setDeleteTarget(null)}
            className="min-h-[44px] flex-1 rounded-xl border border-border text-sm font-medium text-text-secondary transition hover:bg-surface"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            disabled={deleting}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-error text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
          >
            {deleting && <LoadingSpinner size="sm" />}
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
