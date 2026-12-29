import { useEffect, useMemo, useState } from "react";
import CircleCard from "../components/halaqas/CircleCard";
import CreateHalaqaModal from "../components/halaqas/CreateHalaqaModal";
import GenderPromptModal from "../components/halaqas/GenderPromptModal";
import ErrorMessage from "../components/common/ErrorMessage";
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
  const [joiningId, setJoiningId] = useState(null);
  const [requestedIds, setRequestedIds] = useState(() => new Set());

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
    setJoiningId(halaqa.id);
    try {
      const res = await joinHalaqa(halaqa.id);
      if (res?.status === "requested") {
        // private circle: a join-request was created, membership isn't granted yet
        setRequestedIds((ids) => new Set(ids).add(halaqa.id));
      } else {
        setMine((m) => [{ ...halaqa, member_count: halaqa.member_count + 1 }, ...m]);
      }
      setError(null);
    } catch (err) {
      if (err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptTarget(halaqa);
      } else if (err.response?.status === 409 && halaqa.is_private) {
        // request already pending / previously rejected — reflect the state
        // instead of surfacing a raw conflict message
        setRequestedIds((ids) => new Set(ids).add(halaqa.id));
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setJoiningId(null);
    }
  }

  function handleCreated(halaqa) {
    setMine((m) => [halaqa, ...m]);
  }

  return (
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        <h1 className="font-serif text-[23px] leading-tight">Halaqas</h1>
        <p className="mb-[22px] mt-0.5 text-[12.5px] text-mute">
          The circles you're accountable to
        </p>

        <div className="mb-6 flex max-w-[560px] items-center gap-3">
          <input
            type="search"
            className="field flex-1"
            placeholder="Search halaqas…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search halaqas"
          />
          <button onClick={() => setModalOpen(true)} className="btn-ghost flex-none">
            New circle
          </button>
        </div>

        {error && <ErrorMessage message={error} />}
        {loading && (
          <div className="max-w-[560px] animate-pulse space-y-3">
            <div className="h-24 bg-raise" />
            <div className="h-24 bg-raise" />
          </div>
        )}

        {mine && (
          <section>
            <h2 className="seclabel">Yours</h2>
            {myFiltered.length === 0 ? (
              <p className="max-w-[560px] rounded-sharp border border-dashed border-edge p-[34px] text-center text-[13px] text-mute">
                {search
                  ? "None of your circles match this search."
                  : "You haven't joined a circle yet. Find one below, or start your own."}
              </p>
            ) : (
              myFiltered.map((h) => <CircleCard key={h.id} halaqa={h} isMember />)
            )}
          </section>
        )}

        {publicOnes && (
          <section>
            <h2 className="seclabel">Discover</h2>
            {discover.length === 0 ? (
              <p className="max-w-[560px] rounded-sharp border border-dashed border-edge p-[34px] text-center text-[13px] text-mute">
                {search
                  ? "No public circles match this search."
                  : "No new public circles to discover right now."}
              </p>
            ) : (
              discover.map((h) => (
                <CircleCard
                  key={h.id}
                  halaqa={h}
                  isMember={false}
                  onJoin={handleJoin}
                  joining={joiningId === h.id}
                  requested={requestedIds.has(h.id)}
                />
              ))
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
    </div>
  );
}
