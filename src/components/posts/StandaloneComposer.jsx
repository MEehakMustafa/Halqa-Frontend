import { useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { createStandalonePost } from "../../api/posts";
import { apiErrorMessage } from "../../api/client";

/**
 * Composer for posts outside any halaqa.
 *
 * A standalone post is either public (lands in the global feed everyone sees
 * on Home) or private (only on your own Profile). There is no third option
 * here — posts shared inside a halaqa are composed on the halaqa's page,
 * where privacy follows the halaqa.
 */
export default function StandaloneComposer({ onPosted }) {
  const [content, setContent] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const post = await createStandalonePost({ content: content.trim(), private: isPrivate });
      setContent("");
      setIsPrivate(false);
      onPosted?.(post);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-4">
      <textarea
        className="min-h-[80px] w-full resize-y bg-transparent text-[13.5px] text-ink placeholder:text-mute focus:outline-none"
        placeholder={isPrivate ? "Write a private note…" : "Share a reflection with everyone…"}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={5000}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11.5px] text-mute" role="group" aria-label="Visibility">
          <button
            type="button"
            onClick={() => setIsPrivate(false)}
            aria-pressed={!isPrivate}
            className={`rounded border px-2.5 py-1 transition-colors ${
              !isPrivate ? "border-ink text-ink" : "border-edge text-mute hover:text-soft"
            }`}
          >
            Public
          </button>
          <button
            type="button"
            onClick={() => setIsPrivate(true)}
            aria-pressed={isPrivate}
            className={`rounded border px-2.5 py-1 transition-colors ${
              isPrivate ? "border-ink text-ink" : "border-edge text-mute hover:text-soft"
            }`}
          >
            Private
          </button>
          <span className="hidden sm:inline">
            {isPrivate ? "only you can see this" : "visible to everyone"}
          </span>
        </div>
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="flex items-center gap-2 rounded border border-ink px-5 py-1.5 text-[13px] font-semibold text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner size="sm" />}
          Post
        </button>
      </div>
      <ErrorMessage message={error} />
    </form>
  );
}
