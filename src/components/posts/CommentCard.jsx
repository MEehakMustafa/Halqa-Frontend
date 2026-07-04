import Avatar from "../common/Avatar";
import { timeAgo } from "../../utils/time";

export default function CommentCard({ comment }) {
  return (
    <div className="flex gap-3">
      <Avatar name={comment.author_name} size="sm" />
      <div className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-3">
        <p className="text-xs text-text-muted">
          <span className="font-medium text-text-primary">{comment.author_name}</span>
          {" · "}
          {timeAgo(comment.created_at)}
        </p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm">{comment.content}</p>
      </div>
    </div>
  );
}
