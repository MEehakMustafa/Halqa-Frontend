import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import CardMenu from "../components/common/CardMenu";
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import CommentCard from "../components/posts/CommentCard";
import CommentComposer from "../components/posts/CommentComposer";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { SkeletonCard, SkeletonList } from "../components/common/Skeleton";
import { getPost, updatePost, deletePost, deleteComment } from "../api/posts";
import { getHalaqa, getMyHalaqas } from "../api/halaqas";
import { apiErrorMessage } from "../api/client";
import { timeAgo } from "../utils/time";
import { useAuthStore } from "../store/authStore";

function BrowseButton() {
  return (
    <Link
      to="/halaqas"
      className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-background transition hover:bg-primary-hover"
    >
      Browse halaqas
    </Link>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState(null);
  const [isMember, setIsMember] = useState(null);
  const [halaqaCreatedBy, setHalaqaCreatedBy] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState(null);

  // post editing
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  // delete confirm — { kind: "post" } or { kind: "comment", comment }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const p = await getPost(id);
        setPost(p);
        setComments(p.comments); // oldest first from the API
        const [mine, halaqa] = await Promise.all([getMyHalaqas(1, 50), getHalaqa(p.halaqa_id)]);
        setIsMember(mine.some((h) => h.id === p.halaqa_id));
        setHalaqaCreatedBy(halaqa.created_by);
      } catch (err) {
        if (err.response?.status === 404) setNotFound(true);
        else if (err.response?.status === 403) setForbidden(true);
        else setError(apiErrorMessage(err));
      }
    })();
  }, [id]);

  const isAuthor = user != null && post != null && post.author_id === user.id;
  // the creator is the halaqa's admin (joins always get role="member")
  const isAdmin = user != null && halaqaCreatedBy != null && halaqaCreatedBy === user.id;

  function startEdit() {
    setDraft(post.content);
    setEditError(null);
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setEditError(null);
    try {
      const updated = await updatePost(post.id, draft.trim());
      setPost((p) => ({ ...p, ...updated }));
      setEditing(false);
    } catch (err) {
      setEditError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      if (deleteTarget.kind === "post") {
        await deletePost(post.id);
        navigate(`/halaqas/${post.halaqa_id}`, { replace: true });
        return;
      }
      await deleteComment(deleteTarget.comment.id);
      setComments((cs) => cs.filter((c) => c.id !== deleteTarget.comment.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon="🌫️"
          message="This post doesn't exist — it may have been removed."
          action={<BrowseButton />}
        />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon="🔒"
          message="This post is inside a private halaqa. Join it to take part."
          action={<BrowseButton />}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4 md:p-6">
        <SkeletonCard lines={4} />
        <SkeletonList count={3} lines={2} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted" aria-label="Breadcrumb">
        <Link to="/home" className="transition hover:text-text-primary">Home</Link>
        <span aria-hidden="true">→</span>
        <Link to={`/halaqas/${post.halaqa_id}`} className="transition hover:text-text-primary">
          {post.halaqa_name}
        </Link>
        <span aria-hidden="true">→</span>
        <span className="text-text-secondary">Post</span>
      </nav>

      <article className="rounded-xl border border-border bg-surface p-6">
        <header className="flex items-center gap-3">
          <Avatar name={post.author_name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{post.author_name}</p>
            <p className="text-xs text-text-muted">
              {timeAgo(post.created_at)}
              {post.edited_at ? " · edited" : ""}
            </p>
          </div>
          <CardMenu
            canEdit={isAuthor}
            canDelete={isAuthor || isAdmin}
            onEdit={startEdit}
            onDelete={() => { setDeleteError(null); setDeleteTarget({ kind: "post" }); }}
            label="Post options"
          />
        </header>

        {editing ? (
          <form onSubmit={handleSave} className="mt-4">
            <textarea
              rows={4}
              className="input resize-none"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={5000}
              autoFocus
            />
            <ErrorMessage message={editError} />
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
          <p className="mt-4 whitespace-pre-wrap break-words text-[15px]">{post.content}</p>
        )}
      </article>

      <Link
        to={`/halaqas/${post.halaqa_id}`}
        className="inline-block text-sm text-primary transition hover:text-primary-hover"
      >
        ← Back to {post.halaqa_name}
      </Link>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
          Comments ({comments?.length ?? 0})
        </h2>

        {comments?.length === 0 && (
          <EmptyState icon="💬" message="No comments yet. Be the first to respond." />
        )}
        {comments?.map((c) => (
          <CommentCard
            key={c.id}
            comment={c}
            canEdit={user?.id === c.author_id}
            canDelete={user?.id === c.author_id || isAdmin}
            onUpdated={(updated) =>
              setComments((cs) => cs.map((x) => (x.id === updated.id ? updated : x)))
            }
            onDelete={(comment) => { setDeleteError(null); setDeleteTarget({ kind: "comment", comment }); }}
          />
        ))}

        {isMember ? (
          <CommentComposer
            postId={post.id}
            onCommented={(comment) => setComments((cs) => [...cs, comment])}
          />
        ) : (
          isMember !== null && (
            <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-secondary">
              <Link
                to={`/halaqas/${post.halaqa_id}`}
                className="font-medium text-primary hover:text-primary-hover"
              >
                Join {post.halaqa_name}
              </Link>{" "}
              to comment.
            </p>
          )
        )}
      </section>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={deleteTarget?.kind === "post" ? "Delete post" : "Delete comment"}
        message={
          deleteTarget?.kind === "post"
            ? "Delete this post? Its comments will be removed too."
            : "Delete this comment?"
        }
        deleting={deleting}
        error={deleteError}
      />
    </div>
  );
}
