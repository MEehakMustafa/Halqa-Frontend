import { useState } from "react";
import Avatar from "../common/Avatar";
import CardMenu from "../common/CardMenu";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { updateComment } from "../../api/posts";
import { apiErrorMessage } from "../../api/client";
import { timeAgo } from "../../utils/time";

export default function CommentCard({
  comment,
  canEdit = false,
  canDelete = false,
  onUpdated,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function startEdit() {
    setDraft(comment.content);
    setError(null);
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updateComment(comment.id, draft.trim());
      setEditing(false);
      onUpdated?.(updated);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex gap-3">
      <Avatar name={comment.author_name} size="sm" />
      <div className="min-w-0 flex-1 rounded-sharp border border-hair bg-raise px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] text-mute">
            <span className="font-serif text-ink">{comment.author_name}</span>
            {" · "}
            {timeAgo(comment.created_at)}
            {comment.edited_at ? " · edited" : ""}
          </p>
          <CardMenu
            canEdit={canEdit}
            canDelete={canDelete}
            onEdit={startEdit}
            onDelete={() => onDelete?.(comment)}
            label="Comment options"
          />
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="mt-2">
            <textarea
              rows={2}
              className="field resize-none text-sm"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={2000}
              autoFocus
            />
            <ErrorMessage message={error} />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[36px] rounded border border-edge px-4 text-[13px] text-mute transition-colors hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !draft.trim()}
                className="flex min-h-[36px] items-center gap-2 rounded border border-ink px-5 text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:opacity-60"
              >
                {saving && <LoadingSpinner size="sm" />}
                Save
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{comment.content}</p>
        )}
      </div>
    </div>
  );
}
