import { useState } from "react";
import LoadingSpinner from "../common/LoadingSpinner";
import { apiErrorMessage } from "../../api/client";

/**
 * Shared check-in control (home widget + goal cards).
 * Not done -> "Check in" button; click expands an optional-note input.
 * Done -> muted confirmation.
 */
export default function CheckInButton({ checkedIn, onCheckIn }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (checkedIn) {
    return <span className="shrink-0 text-xs font-medium text-success">✓ Done today</span>;
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="min-h-[44px] shrink-0 rounded-full border border-accent/40 bg-accent/10 px-4 text-xs font-medium text-accent transition hover:bg-accent/20 sm:min-h-[36px]"
      >
        Check in
      </button>
    );
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onCheckIn(note.trim() || undefined);
      setOpen(false);
      setNote("");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-wrap items-center gap-2">
      <input
        autoFocus
        type="text"
        className="input min-w-0 flex-1 !rounded-full !py-1.5 text-sm"
        placeholder="Add a note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
      />
      <button
        type="submit"
        disabled={loading}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-accent px-3 text-xs font-semibold text-background transition hover:opacity-90 disabled:opacity-60 sm:min-h-[36px]"
        aria-label="Confirm check-in"
      >
        {loading ? <LoadingSpinner size="sm" /> : "✓"}
      </button>
      <button
        type="button"
        onClick={() => { setOpen(false); setError(null); }}
        className="min-h-[44px] text-xs text-text-muted transition hover:text-text-primary sm:min-h-[36px]"
      >
        Cancel
      </button>
      {error && <p className="w-full text-xs text-error">{error}</p>}
    </form>
  );
}
