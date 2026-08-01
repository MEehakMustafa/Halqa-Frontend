import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPublicHalaqas, getMyHalaqas, joinHalaqa } from "../../api/halaqas";
import { apiErrorMessage } from "../../api/client";
import GenderPromptModal from "../halaqas/GenderPromptModal";

function sample(arr, n) {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

export default function DiscoverWidget({ onJoined }) {
  const [halaqas, setHalaqas] = useState(null);
  const [error, setError] = useState(null);
  const [joining, setJoining] = useState(null);
  const [genderPromptTarget, setGenderPromptTarget] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [publicOnes, mine] = await Promise.all([getPublicHalaqas(1, 20), getMyHalaqas()]);
        const myIds = new Set(mine.map((h) => h.id));
        setHalaqas(sample(publicOnes.filter((h) => !myIds.has(h.id)), 3));
      } catch (err) {
        setError(apiErrorMessage(err));
      }
    })();
  }, []);

  async function handleJoin(halaqa) {
    setJoining(halaqa.id);
    try {
      await joinHalaqa(halaqa.id);
      setHalaqas((hs) => hs.filter((h) => h.id !== halaqa.id));
      onJoined?.();
    } catch (err) {
      if (err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptTarget(halaqa);
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setJoining(null);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Discover halaqas
        </h2>
        <Link to="/halaqas" className="text-xs text-primary hover:text-primary-hover">
          Browse all
        </Link>
      </div>

      {error && <p className="text-sm text-error">{error}</p>}
      {!halaqas && !error && (
        <div className="animate-pulse space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-4 rounded bg-raised" style={{ width: `${90 - i * 20}%` }} />
          ))}
        </div>
      )}
      {halaqas?.length === 0 && (
        <p className="text-sm text-text-muted">Nothing new to discover right now.</p>
      )}

      <ul className="space-y-3">
        {halaqas?.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{h.name}</p>
              <p className="text-xs text-text-muted">
                {h.member_count} member{h.member_count === 1 ? "" : "s"}
              </p>
            </div>
            <button
              onClick={() => handleJoin(h)}
              disabled={joining === h.id}
              className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:opacity-60"
            >
              {joining === h.id ? "…" : "Join"}
            </button>
          </li>
        ))}
      </ul>

      <GenderPromptModal
        isOpen={Boolean(genderPromptTarget)}
        circleGender={genderPromptTarget?.gender}
        onClose={() => setGenderPromptTarget(null)}
        onDone={() => {
          const halaqa = genderPromptTarget;
          setGenderPromptTarget(null);
          handleJoin(halaqa);
        }}
      />
    </section>
  );
}
