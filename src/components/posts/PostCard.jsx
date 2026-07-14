import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import CardMenu from "../common/CardMenu";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { updatePost } from "../../api/posts";
import { apiErrorMessage } from "../../api/client";
import { timeAgo } from "../../utils/time";

export default function PostCard({
  post,
  showHalaqa = true,
  canEdit = false,
  canDelete = false,
  onUpdated,
  onDelete,
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const isLong = post.content.length > 220;

  function startEdit() {
    setDraft(post.content);
    setError(null);
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updatePost(post.id, draft.trim());
      setEditing(false);
      onUpdated?.(updated);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-xl border border-border bg-surface p-5">
      <header className="flex items-center gap-3">
        <Avatar name={post.author_name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{post.author_name}</p>
          <p className="truncate text-xs text-text-muted">
            {showHalaqa ? `${post.halaqa_name} · ` : ""}{timeAgo(post.created_at)}
            {post.edited_at ? " · edited" : ""}
          </p>
        </div>
        <CardMenu
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={startEdit}
          onDelete={() => onDelete?.(post)}
          label="Post options"
        />
      </header>

      {editing ? (
        <form onSubmit={handleSave} className="mt-3">
          <textarea
            rows={4}
            className="input resize-none"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={5000}
            autoFocus
          />
          <ErrorMessage message={error} />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[36px] rounded-full border border-border px-4 text-sm text-text-secondary transition hover:bg-raised"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !draft.trim()}
              className="flex min-h-[36px] items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-60"
            >
              {saving && <LoadingSpinner size="sm" />}
              Save
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className={`mt-3 whitespace-pre-wrap break-words text-[15px] ${!expanded && isLong ? "line-clamp-3" : ""}`}>
            {post.content}
          </p>
          {isLong && !expanded && (
            <button
              onClick={() => setExpanded(true)}
              className="mt-1 text-sm text-primary transition hover:text-primary-hover"
            >
              Read more
            </button>
          )}
        </>
      )}

      <footer className="mt-4 flex items-center justify-between text-sm text-text-secondary">
        <span>
          💬 {post.comment_count} comment{post.comment_count === 1 ? "" : "s"}
        </span>
        <Link
          to={`/posts/${post.id}`}
          className="font-medium text-primary transition hover:text-primary-hover"
        >
          View discussion
        </Link>
      </footer>
    </article>
  );
}
