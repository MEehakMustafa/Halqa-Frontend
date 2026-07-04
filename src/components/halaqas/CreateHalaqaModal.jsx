import { useState } from "react";
import Modal from "../common/Modal";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { createHalaqa } from "../../api/halaqas";
import { apiErrorMessage } from "../../api/client";

export default function CreateHalaqaModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function reset() {
    setName("");
    setDescription("");
    setIsPrivate(false);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const halaqa = await createHalaqa({
        name: name.trim(),
        description: description.trim() || null,
        is_private: isPrivate,
      });
      onCreated(halaqa);
      reset();
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err)); // stay open so nothing typed is lost
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a halaqa">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="halaqa-name" className="label">Name</label>
          <input
            id="halaqa-name"
            type="text"
            className="input"
            placeholder="e.g. Fajr Accountability"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div>
          <label htmlFor="halaqa-desc" className="label">Description</label>
          <textarea
            id="halaqa-desc"
            className="input min-h-[88px] resize-y"
            placeholder="What is this circle about? (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Private</p>
            <p className="text-xs text-text-muted">Private halaqas are invite-only</p>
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

        <ErrorMessage message={error} />

        <button type="submit" className="btn-primary" disabled={loading || !name.trim()}>
          {loading ? <LoadingSpinner size="sm" /> : "Create"}
        </button>
      </form>
    </Modal>
  );
}
