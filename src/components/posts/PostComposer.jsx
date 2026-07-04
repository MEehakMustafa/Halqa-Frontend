import { useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { createPost } from "../../api/halaqas";
import { apiErrorMessage } from "../../api/client";

export default function PostComposer({ halaqaId, onPosted }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const post = await createPost(halaqaId, content.trim());
      setContent("");
      onPosted(post);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-surface p-4">
      <textarea
        className="input min-h-[80px] resize-y border-0 bg-transparent px-0 py-0 focus:ring-0"
        placeholder="Share a reflection with your circle…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={5000}
      />
      <div className="mt-2 flex items-center justify-between">
        <ErrorMessage message={error} />
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="ml-auto flex items-center gap-2 rounded-full bg-primary px-5 py-1.5 text-sm font-semibold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoadingSpinner size="sm" />}
          Post
        </button>
      </div>
    </form>
  );
}
