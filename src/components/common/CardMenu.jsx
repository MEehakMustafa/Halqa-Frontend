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
        className="rounded px-2 py-0.5 text-lg leading-none text-mute transition-colors hover:text-ink"
        aria-label={label}
      >
        ⋯
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 z-20 mt-1 w-32 rounded-sharp border border-hair bg-raise py-1">
            {canEdit && (
              <button
                onClick={() => { setOpen(false); onEdit(); }}
                className="block w-full px-4 py-2.5 text-left text-[12.5px] text-ink transition-colors hover:bg-ground"
              >
                Edit
              </button>
            )}
            {canDelete && (
              // destructive, but not tinted: the system has no second colour,
              // and the confirmation modal is what actually guards this
              <button
                onClick={() => { setOpen(false); onDelete(); }}
                className="block w-full px-4 py-2.5 text-left text-[12.5px] text-soft transition-colors hover:bg-ground"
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
