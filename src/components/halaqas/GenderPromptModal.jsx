import { useState } from "react";
import Modal from "../common/Modal";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { updateMe } from "../../api/auth";
import { apiErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/authStore";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

const CIRCLE_GENDER_LABEL = { brothers: "brothers", sisters: "sisters" };

/** Shown when an action 403s with GENDER_REQUIRED (joining or creating a
 * gendered circle). Sets the user's gender via PATCH /me, then calls
 * onDone so the caller can retry the action that triggered the prompt.
 * `circleGender` ("brothers"/"sisters"), when known, names the circle in
 * the prompt so it reads as an explanation, not a dead-end. */
export default function GenderPromptModal({ isOpen, onClose, onDone, circleGender }) {
  const setUser = useAuthStore((s) => s.setUser);
  const [gender, setGender] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!gender) return;
    setError(null);
    setLoading(true);
    try {
      const updated = await updateMe({ gender });
      setUser(updated);
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set your gender to continue">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-text-secondary">
          {circleGender && CIRCLE_GENDER_LABEL[circleGender]
            ? `This circle is for ${CIRCLE_GENDER_LABEL[circleGender]} only. Set your gender once to continue.`
            : "This circle is gender-specific. Set your gender once to continue."}
        </p>
        <div className="flex gap-3">
          {GENDERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGender(opt.value)}
              className={`flex-1 rounded-xl border py-3 text-sm font-medium transition ${
                gender === opt.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-text-secondary hover:bg-surface"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="btn-primary" disabled={loading || !gender}>
          {loading ? <LoadingSpinner size="sm" /> : "Save and continue"}
        </button>
      </form>
    </Modal>
  );
}
