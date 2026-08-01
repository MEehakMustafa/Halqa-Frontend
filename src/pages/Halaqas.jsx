import { useEffect, useMemo, useState } from "react";
import HalaqaCard from "../components/halaqas/HalaqaCard";
import CreateHalaqaModal from "../components/halaqas/CreateHalaqaModal";
import GenderPromptModal from "../components/halaqas/GenderPromptModal";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import { SkeletonGrid } from "../components/common/Skeleton";
import { getMyHalaqas, getPublicHalaqas, joinHalaqa } from "../api/halaqas";
import { apiErrorMessage } from "../api/client";

function matches(halaqa, q) {
  const hay = `${halaqa.name} ${halaqa.description || ""}`.toLowerCase();
  return hay.includes(q.toLowerCase());
}

export default function Halaqas() {
  const [mine, setMine] = useState(null);
  const [publicOnes, setPublicOnes] = useState(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [genderPromptTarget, setGenderPromptTarget] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [m, p] = await Promise.all([getMyHalaqas(1, 50), getPublicHalaqas(1, 100)]);
        setMine(m);
        setPublicOnes(p);
      } catch (err) {
        setError(apiErrorMessage(err));
      }
    })();
  }, []);

  const loading = (!mine || !publicOnes) && !error;
  const myIds = useMemo(() => new Set(mine?.map((h) => h.id)), [mine]);

  const myFiltered = useMemo(
    () => mine?.filter((h) => matches(h, search)) ?? [],
    [mine, search]
  );
  const discover = useMemo(
    () => publicOnes?.filter((h) => !myIds.has(h.id) && matches(h, search)) ?? [],
    [publicOnes, myIds, search]
  );

  async function handleJoin(halaqa) {
    try {
      await joinHalaqa(halaqa.id);
      setMine((m) => [{ ...halaqa, member_count: halaqa.member_count + 1 }, ...m]);
      setError(null);
    } catch (err) {
      if (err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptTarget(halaqa);
      } else {
        setError(apiErrorMessage(err));
      }
    }
  }

  function handleCreated(halaqa) {
    setMine((m) => [halaqa, ...m]);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true">
            🔍
          </span>
          <input
            type="search"
            className="input pl-10"
            placeholder="Search halaqas…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search halaqas"
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn-primary sm:w-auto sm:px-5"
        >
          Create halaqa
        </button>
      </div>

      {error && <ErrorMessage message={error} />}
      {loading && (
        <section>
          <div className="mb-3 h-6 w-32 animate-pulse rounded bg-raised" />
          <SkeletonGrid count={3} lines={3} />
        </section>
      )}

      {mine && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">My Halaqas</h2>
          {myFiltered.length === 0 ? (
            <EmptyState
              icon="🔵"
              message={
                search
                  ? "None of your halaqas match this search."
                  : "You haven't joined a halaqa yet. Find one below, or create your own."
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myFiltered.map((h) => (
                <HalaqaCard key={h.id} halaqa={h} isMember onJoin={handleJoin} />
              ))}
            </div>
          )}
        </section>
      )}

      {publicOnes && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Discover</h2>
          {discover.length === 0 ? (
            <EmptyState
              icon="🌍"
              message={
                search
                  ? "No public halaqas match this search."
                  : "No new public halaqas to discover right now."
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {discover.map((h) => (
                <HalaqaCard key={h.id} halaqa={h} isMember={false} onJoin={handleJoin} />
              ))}
            </div>
          )}
        </section>
      )}

      <CreateHalaqaModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />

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
    </div>
  );
}
