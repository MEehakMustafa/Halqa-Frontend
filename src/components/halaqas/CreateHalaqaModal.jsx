import { useState } from "react";
import Modal from "../common/Modal";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import GenderPromptModal from "./GenderPromptModal";
import { createHalaqa } from "../../api/halaqas";
import { apiErrorMessage } from "../../api/client";
import { prayerLabel } from "../../utils/prayer";

export default function CreateHalaqaModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [prayerMode, setPrayerMode] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [genderPromptOpen, setGenderPromptOpen] = useState(false);

  function reset() {
    setName("");
    setDescription("");
    setIsPrivate(false);
    setPrayerMode("");
    setGender("");
    setError(null);
  }

  async function doCreate() {
    setError(null);
    setLoading(true);
    try {
      const halaqa = await createHalaqa({
        name: name.trim(),
        description: description.trim() || null,
        is_private: isPrivate,
        prayer_mode: prayerMode || null,
        gender: gender || null,
      });
      onCreated(halaqa);
      reset();
      onClose();
    } catch (err) {
      // a gendered circle must match its own creator's gender (see
      // CLAUDE.md BINDING note) — prompt inline rather than just erroring
      if (err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptOpen(true);
      } else {
        setError(apiErrorMessage(err)); // stay open so nothing typed is lost
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    doCreate();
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
            placeholder={`e.g. ${prayerLabel("fajr")} Accountability`}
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
            <p className="text-xs text-text-muted">
              Private circles ask the creator to approve before you join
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

        <div>
          <label htmlFor="halaqa-prayer-mode" className="label">Prayer check-ins</label>
          <select
            id="halaqa-prayer-mode"
            className="input"
            value={prayerMode}
            onChange={(e) => setPrayerMode(e.target.value)}
          >
            <option value="">Off</option>
            <option value="fajr_only">{prayerLabel("fajr")} only</option>
            <option value="all_five">All five prayers</option>
          </select>
        </div>

        <div>
          <label htmlFor="halaqa-gender" className="label">Gender</label>
          <select
            id="halaqa-gender"
            className="input"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="">Open to everyone</option>
            <option value="brothers">Brothers only</option>
            <option value="sisters">Sisters only</option>
          </select>
          <p className="mt-1.5 text-xs text-text-muted">
            Must match your own gender — set it on your profile first if you haven't.
          </p>
        </div>

        <ErrorMessage message={error} />

        <button type="submit" className="btn-primary" disabled={loading || !name.trim()}>
          {loading ? <LoadingSpinner size="sm" /> : "Create"}
        </button>
      </form>

      <GenderPromptModal
        isOpen={genderPromptOpen}
        circleGender={gender || null}
        onClose={() => setGenderPromptOpen(false)}
        onDone={() => {
          setGenderPromptOpen(false);
          doCreate();
        }}
      />
    </Modal>
  );
}
