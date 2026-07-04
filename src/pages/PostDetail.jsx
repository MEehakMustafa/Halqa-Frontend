import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import CommentCard from "../components/posts/CommentCard";
import CommentComposer from "../components/posts/CommentComposer";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import { SkeletonCard, SkeletonList } from "../components/common/Skeleton";
import { getPost } from "../api/posts";
import { getMyHalaqas } from "../api/halaqas";
import { apiErrorMessage } from "../api/client";
import { timeAgo } from "../utils/time";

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
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState(null);
  const [isMember, setIsMember] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const p = await getPost(id);
        setPost(p);
        setComments(p.comments); // oldest first from the API
        const mine = await getMyHalaqas(1, 50);
        setIsMember(mine.some((h) => h.id === p.halaqa_id));
      } catch (err) {
        if (err.response?.status === 404) setNotFound(true);
        else if (err.response?.status === 403) setForbidden(true);
        else setError(apiErrorMessage(err));
      }
    })();
  }, [id]);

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
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{post.author_name}</p>
            <p className="text-xs text-text-muted">{timeAgo(post.created_at)}</p>
          </div>
        </header>
        <p className="mt-4 whitespace-pre-wrap break-words text-[15px]">{post.content}</p>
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
          <CommentCard key={c.id} comment={c} />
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
    </div>
  );
}
