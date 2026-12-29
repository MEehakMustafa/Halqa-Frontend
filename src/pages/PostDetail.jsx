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
    <Link to="/halaqas" className="btn-ghost inline-block">
      Find another circle
    </Link>
  );
}

/** Every branch of this page sits in the same frame. */
function Page({ children, className = "" }) {
  return (
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className={`mx-auto max-w-[860px] ${className}`}>{children}</div>
    </div>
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
        if (p.halaqa_id != null) {
          const [mine, halaqa] = await Promise.all([getMyHalaqas(1, 50), getHalaqa(p.halaqa_id)]);
          setIsMember(mine.some((h) => h.id === p.halaqa_id));
          setHalaqaCreatedBy(halaqa.created_by);
        } else {
          // standalone post: no halaqa, anyone signed in may comment
          setIsMember(true);
          setHalaqaCreatedBy(null);
        }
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
        // standalone posts have no halaqa to return to — go to the profile
        navigate(post.halaqa_id != null ? `/halaqas/${post.halaqa_id}` : "/profile", { replace: true });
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
      <Page>
        <EmptyState
          message="This post doesn't exist — it may have been removed."
          action={<BrowseButton />}
        />
      </Page>
    );
  }

  if (forbidden) {
    return (
      <Page>
        <EmptyState
          message="This post is inside a private circle. Join it to take part."
          action={<BrowseButton />}
        />
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <ErrorMessage message={error} />
      </Page>
    );
  }

  if (!post) {
    return (
      <Page className="space-y-4">
        <SkeletonCard lines={4} />
        <SkeletonList count={3} lines={2} />
      </Page>
    );
  }

  return (
    <Page className="max-w-[560px] space-y-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11px] text-mute" aria-label="Breadcrumb">
        <Link to="/home" className="transition-colors hover:text-ink">Home</Link>
        <span aria-hidden="true">→</span>
        {post.halaqa_id != null ? (
          <Link to={`/halaqas/${post.halaqa_id}`} className="transition-colors hover:text-ink">
            {post.halaqa_name}
          </Link>
        ) : (
          <span className="text-soft">{post.is_private ? "Private post" : "Public post"}</span>
        )}
        <span aria-hidden="true">→</span>
        <span className="text-soft">Post</span>
      </nav>


      <article className="panel p-[18px]">
        <header className="flex items-center gap-3">
          <Avatar name={post.author_name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-sm text-ink">{post.author_name}</p>
            <p className="text-[11px] text-mute">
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
              className="field resize-none"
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
          <p className="mt-4 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">{post.content}</p>
        )}
      </article>

      <Link
        to={post.halaqa_id != null ? `/halaqas/${post.halaqa_id}` : "/home"}
        className="inline-block text-[12.5px] text-ink underline underline-offset-2 transition-colors hover:text-soft"
      >
        {post.halaqa_id != null ? `Back to ${post.halaqa_name}` : "Back to the feed"}
      </Link>

      <section className="space-y-4">
        <h2 className="text-[10px] uppercase tracking-label text-mute">
          {comments?.length ?? 0} comment{comments?.length === 1 ? "" : "s"}
        </h2>

        {comments?.length === 0 && (
          <EmptyState message="No one has responded yet. You could be the first." />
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
            <p className="panel px-4 py-3 text-[12.5px] text-mute">
              <Link
                to={`/halaqas/${post.halaqa_id}`}
                className="text-ink underline underline-offset-2 hover:text-soft"
              >
                Join {post.halaqa_name}
              </Link>{" "}
              to take part.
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
    </Page>
  );
}
