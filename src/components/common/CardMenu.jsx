import { useState } from "react";

/** The "⋯" dropdown used on posts and comments. Renders nothing when the
 * viewer can neither edit nor delete. */
export default function CardMenu({ canEdit = false, canDelete = false, onEdit, onDelete, label = "Options" }) {
  const [open, setOpen] = useState(false);

  if (!canEdit && !canDelete) return null;

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-lg px-2 py-0.5 text-lg leading-none text-text-muted transition hover:bg-raised hover:text-text-primary"
        aria-label={label}
      >
        ⋯
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-border bg-raised py-1 shadow-lg shadow-black/40">
            {canEdit && (
              <button
                onClick={() => { setOpen(false); onEdit(); }}
                className="block w-full px-4 py-2.5 text-left text-sm transition hover:bg-surface"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => { setOpen(false); onDelete(); }}
                className="block w-full px-4 py-2.5 text-left text-sm text-error transition hover:bg-surface"
              >
                Delete
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
