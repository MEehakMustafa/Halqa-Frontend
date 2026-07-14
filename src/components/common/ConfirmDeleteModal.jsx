import Modal from "./Modal";
import ErrorMessage from "./ErrorMessage";
import LoadingSpinner from "./LoadingSpinner";

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, title, message, deleting = false, error = null }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-sm text-text-secondary">{message}</p>
      <ErrorMessage message={error} />
      <div className="mt-6 flex gap-3">
        <button
          onClick={onClose}
          className="min-h-[44px] flex-1 rounded-xl border border-border text-sm font-medium text-text-secondary transition hover:bg-surface"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={deleting}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-error text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
        >
          {deleting && <LoadingSpinner size="sm" />}
          Delete
        </button>
      </div>
    </Modal>
  );
}
