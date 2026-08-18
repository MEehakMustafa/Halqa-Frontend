import Modal from "./Modal";
import ErrorMessage from "./ErrorMessage";
import LoadingSpinner from "./LoadingSpinner";

/**
 * The destructive action carries no colour of its own.
 *
 * The system has one accent, reserved for prayed/earned/today, and no second
 * hue to spend on danger — so weight and copy do the work: the confirm is the
 * only bold control here, and the message names exactly what disappears.
 * Cancel stays the wider, quieter default.
 */
export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, title, message, deleting = false, error = null }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-[13px] leading-relaxed text-soft">{message}</p>
      <ErrorMessage message={error} />
      <div className="mt-6 flex gap-3">
        <button
          onClick={onClose}
          className="min-h-[44px] flex-1 rounded border border-edge text-[13px] text-mute transition-colors hover:text-ink"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={deleting}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded border border-ink text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:opacity-60"
        >
          {deleting && <LoadingSpinner size="sm" />}
          Delete
        </button>
      </div>
    </Modal>
  );
}
