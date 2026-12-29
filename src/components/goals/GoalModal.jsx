import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { createGoal, updateGoal } from "../../api/goals";
import { apiErrorMessage } from "../../api/client";

/** Add (goal == null) or edit (goal object) a goal. */
export default function GoalModal({ isOpen, onClose, onSaved, goal, halaqas }) {
  const editing = Boolean(goal);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDays, setTargetDays] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [halaqaId, setHalaqaId] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(goal?.title ?? "");
    setDescription(goal?.description ?? "");
    setTargetDays(goal?.target_days != null ? String(goal.target_days) : "");
    setReminderTime(goal?.reminder_time ?? "");
    setHalaqaId(goal?.halaqa_id != null ? String(goal.halaqa_id) : "");
    setIsPrivate(goal?.is_private ?? false);
    setError(null);
  }, [isOpen, goal]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      target_days: targetDays ? Number(targetDays) : null,
      reminder_time: reminderTime || null,
      halaqa_id: halaqaId ? Number(halaqaId) : null,
      is_private: halaqaId ? isPrivate : false,
    };
    try {
      const saved = editing ? await updateGoal(goal.id, payload) : await createGoal(payload);
      onSaved(saved, editing);
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err)); // stay open, keep the form
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editing ? "Edit goal" : "Add a goal"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal-title" className="label">Title</label>
          <input
            id="goal-title"
            type="text"
            className="input"
            placeholder="e.g. Read Quran daily"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
          />
        </div>

        <div>
          <label htmlFor="goal-desc" className="label">Description</label>
          <textarea
            id="goal-desc"
            className="input min-h-[72px] resize-y"
            placeholder="What does success look like? (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>

        <div>
          <label htmlFor="goal-target" className="label">Target days</label>
          <input
            id="goal-target"
            type="number"
            min="1"
            max="3650"
            className="input"
            placeholder="e.g. 30 (optional)"
            value={targetDays}
            onChange={(e) => setTargetDays(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="goal-reminder" className="label">Daily reminder</label>
          <input
            id="goal-reminder"
            type="time"
            className="input"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
          />
          <p className="mt-1 text-xs text-text-muted">
            Optional. One nudge a day at this time, in your own timezone.
            {halaqaId && !isPrivate ? " Everyone in the circle gets it at this time on their own clock." : ""}
            {reminderTime ? " Clear the field to turn it off." : ""}
          </p>
        </div>

        <div>
          <label htmlFor="goal-halaqa" className="label">Share in halaqa</label>
          <select
            id="goal-halaqa"
            className="input"
            value={halaqaId}
            onChange={(e) => setHalaqaId(e.target.value)}
          >
            <option value="">Keep personal</option>
            {halaqas.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        {halaqaId && (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Private</p>
              <p className="text-xs text-text-muted">
                Track it against this halaqa, but only you can see it
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPrivate}
              onClick={() => setIsPrivate(!isPrivate)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${isPrivate ? "bg-primary" : "bg-border"}`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${isPrivate ? "left-[22px]" : "left-0.5"}`}
              />
            </button>
          </div>
        )}

        <ErrorMessage message={error} />

        <button type="submit" className="btn-primary min-h-[44px]" disabled={loading || !title.trim()}>
          {loading ? <LoadingSpinner size="sm" /> : editing ? "Save changes" : "Add goal"}
        </button>
      </form>
    </Modal>
  );
}
