import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";
import { timeAgo } from "../../utils/time";

export default function PostCard({ post, showHalaqa = true }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = post.content.length > 220;

  return (
    <article className="rounded-xl border border-border bg-surface p-5">
      <header className="flex items-center gap-3">
        <Avatar name={post.author_name} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{post.author_name}</p>
          <p className="truncate text-xs text-text-muted">
            {showHalaqa ? `${post.halaqa_name} · ` : ""}{timeAgo(post.created_at)}
          </p>
        </div>
      </header>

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
