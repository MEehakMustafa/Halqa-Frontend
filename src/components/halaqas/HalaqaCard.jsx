import { useState } from "react";
import { Link } from "react-router-dom";
import LoadingSpinner from "../common/LoadingSpinner";

export default function HalaqaCard({ halaqa, isMember, onJoin }) {
  const [joining, setJoining] = useState(false);

  async function handleJoin() {
    setJoining(true);
    try {
      await onJoin(halaqa);
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface p-5 transition hover:border-text-muted/40">
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 truncate font-semibold">{halaqa.name}</h3>
        <span className="shrink-0 rounded-full bg-raised px-2 py-0.5 text-xs text-text-secondary">
          {halaqa.is_private ? "🔒 Private" : "🌍 Public"}
        </span>
      </div>

      <p className="mt-1.5 flex-1 text-sm text-text-secondary line-clamp-2">
        {halaqa.description || "No description yet."}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-text-muted">
          {halaqa.member_count} member{halaqa.member_count === 1 ? "" : "s"}
        </span>
        {isMember ? (
          <Link
            to={`/halaqas/${halaqa.id}`}
            className="flex min-h-[44px] items-center rounded-full border border-border px-4 text-xs font-medium text-text-primary transition hover:bg-raised sm:min-h-[32px]"
          >
            Open
          </Link>
        ) : (
          <button
            onClick={handleJoin}
            disabled={joining}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:opacity-60 sm:min-h-[32px]"
          >
            {joining && <LoadingSpinner size="sm" className="!h-3 !w-3" />}
            Join
          </button>
        )}
      </div>
    </div>
  );
}
