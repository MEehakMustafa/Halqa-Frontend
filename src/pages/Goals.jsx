import { useEffect, useMemo, useState } from "react";
import GoalIntentionCard from "../components/goals/GoalIntentionCard";
import GoalModal from "../components/goals/GoalModal";
import Modal from "../components/common/Modal";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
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
    if (!user) return; // wait for /me so we know who "me" is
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
        // /goals/me now already includes shared halaqa goals the user
        // participates in, so keep only ones it did not return
        const myIds = new Set((myGoals ?? []).map((g) => g.id));
        setTracked(perHalaqa.flat().filter((g) => !myIds.has(g.id)));
      } catch (err) {
        setTrackedError(apiErrorMessage(err));
      }
    })();
  }, [user, myGoals]);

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
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        <h1 className="font-serif text-[23px] leading-tight">My Goals</h1>
        <p className="mb-[22px] mt-0.5 text-[12.5px] text-mute">
          Intentions you're keeping, day by day
        </p>

        {/* ── your own intentions ── */}
        <section>
          <h2 className="seclabel">Yours</h2>

          {myError && <ErrorMessage message={myError} />}
          {!myGoals && !myError && (
            <div className="max-w-[560px] animate-pulse space-y-3">
              <div className="h-28 bg-raise" />
              <div className="h-28 bg-raise" />
            </div>
          )}
          {myGoals?.length === 0 && (
            <p className="max-w-[560px] rounded-sharp border border-dashed border-edge p-[34px] text-center text-[13px] text-mute">
              Nothing set yet. An intention is something you can keep, or not keep, each day.
            </p>
          )}
          {myGoals?.map((goal) => (
            <GoalIntentionCard
              key={goal.id}
              goal={goal}
              isOwner={goal.user_id === user?.id}
              canCheckIn
              halaqaName={halaqaNames[goal.halaqa_id]}
              timezone={user?.timezone}
              onEdit={(g) => setModalGoal(g)}
              onDelete={(g) => { setDeleteError(null); setDeleteTarget(g); }}
            />
          ))}

          <button onClick={() => setModalGoal(null)} className="btn-ghost mt-2">
            Set a new intention
          </button>
        </section>

        {/* ── goals shared into your circles ── */}
        {tracked?.length > 0 && (
          <section>
            <h2 className="seclabel">From your halaqas</h2>
            {trackedError && <ErrorMessage message={trackedError} />}
            {tracked.map((goal) => (
              <GoalIntentionCard
                key={goal.id}
                goal={goal}
                isOwner={false}
                canCheckIn={false}
                halaqaName={goal.halaqaName}
                timezone={user?.timezone}
              />
            ))}
          </section>
        )}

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
    </div>
  );
}
