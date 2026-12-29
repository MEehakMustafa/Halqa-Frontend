import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import CardMenu from "../common/CardMenu";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { updatePost, likePost, unlikePost } from "../../api/posts";
import { apiErrorMessage } from "../../api/client";
import { timeAgo } from "../../utils/time";

/** A heart for "I liked this" — a gesture, not a metric. No number is ever
 * rendered next to it (the API doesn't send one). */
function LikeButton({ post, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const liked = Boolean(post.liked_by_me);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const updated = liked ? await unlikePost(post.id) : await likePost(post.id);
      onUpdated?.(updated);
    } catch {
      // a failed like is not worth an error banner — the heart simply stays put
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      title={liked ? "Unlike" : "Like"}
      className={`text-[15px] leading-none transition-colors disabled:opacity-60 ${
        liked ? "text-ink" : "text-mute hover:text-soft"
      }`}
    >
      {liked ? "♥" : "♡"}
    </button>
  );
}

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
    <article className="panel p-[18px]">
      <header className="flex items-center gap-3">
        <Avatar name={post.author_name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm text-ink">{post.author_name}</p>
          <p className="truncate text-[11px] text-mute">
            {post.is_private ? "Private · " : ""}
            {showHalaqa && post.halaqa_name ? `${post.halaqa_name} · ` : ""}
            {timeAgo(post.created_at)}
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
            className="field resize-none"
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
        <>
          <p className={`mt-3 whitespace-pre-wrap break-words text-[15px] ${!expanded && isLong ? "line-clamp-3" : ""}`}>
            {post.content}
          </p>
          {isLong && !expanded && (
            <button
              onClick={() => setExpanded(true)}
              className="mt-1 text-[13px] text-ink underline underline-offset-2 transition-colors hover:text-soft"
            >
              Read more
            </button>
          )}
        </>
      )}

      <footer className="mt-4 flex items-center justify-between text-[12.5px] text-mute">
        <span className="flex items-center gap-3">
          <LikeButton post={post} onUpdated={onUpdated} />
          <span>
            {post.comment_count} comment{post.comment_count === 1 ? "" : "s"}
          </span>
        </span>
        <Link
          to={`/posts/${post.id}`}
          className="text-ink underline underline-offset-2 transition-colors hover:text-soft"
        >
          View discussion
        </Link>
      </footer>
    </article>
  );
}
