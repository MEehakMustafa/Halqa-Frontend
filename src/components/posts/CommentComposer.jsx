import { useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { createComment } from "../../api/posts";
import { apiErrorMessage } from "../../api/client";

export default function CommentComposer({ postId, onCommented }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function autoGrow(e) {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const comment = await createComment(postId, content.trim());
      setContent("");
      onCommented(comment);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-4">
      <textarea
        rows={1}
        className="w-full resize-none overflow-hidden bg-transparent text-[13.5px] text-ink placeholder:text-mute focus:outline-none"
        placeholder="Add to the discussion…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onInput={autoGrow}
        maxLength={2000}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <ErrorMessage message={error} />
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="ml-auto flex min-h-[36px] items-center gap-2 rounded border border-ink px-5 text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner size="sm" />}
          Comment
        </button>
      </div>
    </form>
  );
}
