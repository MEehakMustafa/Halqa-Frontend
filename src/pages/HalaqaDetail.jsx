import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PostCard from "../components/posts/PostCard";
import PostComposer from "../components/posts/PostComposer";
import QuestionCard from "../components/questions/QuestionCard";
import QuestionHistory from "../components/questions/QuestionHistory";
import PrayerSection from "../components/prayer/PrayerSection";
import StreakBadge from "../components/common/StreakBadge";
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import GenderPromptModal from "../components/halaqas/GenderPromptModal";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { SkeletonCard, SkeletonList } from "../components/common/Skeleton";
import {
  getHalaqa,
  getMyHalaqas,
  joinHalaqa,
  leaveHalaqa,
  getHalaqaPosts,
  getHalaqaGoals,
  getJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
} from "../api/halaqas";
import { getGoalStats } from "../api/goals";
import { deletePost } from "../api/posts";
import { apiErrorMessage } from "../api/client";
import { circlePrayers, prayerLabel } from "../utils/prayer";
import { useAuthStore } from "../store/authStore";

const PAGE_SIZE = 20;

/** "Fajar · " / "All five · " / "" — the bar the circle keeps, stated up front. */
function modeLabel(prayerMode) {
  if (!prayerMode) return "";
  return prayerMode === "all_five"
    ? "All five · "
    : `${prayerLabel(circlePrayers(prayerMode)[0])} · `;
}

/* ── Posts tab ──────────────────────────────────────────── */

function PostsTab({ halaqa, isMember }) {
  const user = useAuthStore((s) => s.user);
  // the creator is the halaqa's admin (joins always get role="member")
  const isAdmin = user != null && halaqa.created_by === user.id;
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState(null);
  const [forbidden, setForbidden] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const load = useCallback(
    async (pageNum) => {
      try {
        const data = await getHalaqaPosts(halaqa.id, pageNum, PAGE_SIZE);
        setHasMore(data.length === PAGE_SIZE);
        setPosts((prev) => (pageNum === 1 ? data : [...(prev ?? []), ...data]));
        setPage(pageNum);
        setError(null);
      } catch (err) {
        if (err.response?.status === 403) setForbidden(true);
        else setError(apiErrorMessage(err));
      }
    },
    [halaqa.id]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePost(deleteTarget.id);
      setPosts((ps) => ps.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(apiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  if (forbidden) {
    return (
      <EmptyState message="This circle is private. Join it to see what's shared inside." />
    );
  }

  return (
    <div className="space-y-4">
      {isMember ? (
        <PostComposer halaqaId={halaqa.id} onPosted={(post) => setPosts((p) => [post, ...(p ?? [])])} />
      ) : (
        <p className="panel px-4 py-3 text-[12.5px] text-mute">
          Join this circle to share a reflection.
        </p>
      )}

      {error && <ErrorMessage message={error} />}
      {!posts && !error && <SkeletonList count={3} lines={3} />}
      {posts?.length === 0 && (
        <EmptyState message="Nothing shared yet. Say the first thing." />
      )}

      {posts?.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          showHalaqa={false}
          canEdit={user?.id === post.author_id}
          canDelete={user?.id === post.author_id || isAdmin}
          onUpdated={(p) => setPosts((ps) => ps.map((x) => (x.id === p.id ? p : x)))}
          onDelete={(p) => { setDeleteError(null); setDeleteTarget(p); }}
        />
      ))}

      {hasMore && (
        <button
          onClick={async () => {
            setLoadingMore(true);
            await load(page + 1);
            setLoadingMore(false);
          }}
          disabled={loadingMore}
          className="btn-ghost mx-auto flex min-h-[44px] items-center gap-2"
        >
          {loadingMore && <LoadingSpinner size="sm" />}
          Load more
        </button>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete post"
        message="Delete this post? Its comments will be removed too."
        deleting={deleting}
        error={deleteError}
      />
    </div>
  );
}

/* ── Goals tab ──────────────────────────────────────────── */

function HalaqaGoalCard({ goal }) {
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);

  useEffect(() => {
    getGoalStats(goal.id)
      .then(setStats)
      .catch((err) => setStatsError(apiErrorMessage(err)));
  }, [goal.id]);

  return (
    <div className="panel px-[18px] py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-serif text-sm text-ink">{goal.title}</p>
          <p className="mt-0.5 text-[11px] text-mute">{goal.owner_name}</p>
        </div>
        {stats ? (
          <StreakBadge streak={stats.current_streak} />
        ) : statsError ? (
          <span className="text-[11px] text-mute">{statsError}</span>
        ) : (
          <span className="h-4 w-16 animate-pulse bg-ground" />
        )}
      </div>

      {goal.target_days && stats && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-sm bg-edge">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${Math.round((stats.completion_rate ?? 0) * 100)}%` }}
            />
          </div>
          <p className="mt-1 font-mono text-[11px] text-mute">
            {stats.total_checkins}/{goal.target_days} days
          </p>
        </div>
      )}
    </div>
  );
}

function GoalsTab({ halaqa }) {
  const [goals, setGoals] = useState(null);
  const [error, setError] = useState(null);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    getHalaqaGoals(halaqa.id)
      .then(setGoals)
      .catch((err) => {
        if (err.response?.status === 403) setForbidden(true);
        else setError(apiErrorMessage(err));
      });
  }, [halaqa.id]);

  if (forbidden) {
    return <EmptyState message="This circle is private. Join it to see the goals shared inside." />;
  }

  return (
    <div className="space-y-4">
      {error && <ErrorMessage message={error} />}
      {!goals && !error && <SkeletonList count={2} lines={2} />}
      {goals?.length === 0 && (
        <EmptyState message="No goal shared with the circle yet. Share one from My Goals." />
      )}
      {goals?.map((goal) => (
        <HalaqaGoalCard key={goal.id} goal={goal} />
      ))}
    </div>
  );
}

/* ── Join requests (creator only) ───────────────────────── */

function JoinRequestsSection({ halaqa }) {
  const user = useAuthStore((s) => s.user);
  const isCreator = user != null && halaqa.created_by === user.id;
  const [requests, setRequests] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setRequests(await getJoinRequests(halaqa.id));
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }, [halaqa.id]);

  useEffect(() => {
    if (isCreator && halaqa.is_private) load();
  }, [isCreator, halaqa.is_private, load]);

  if (!isCreator || !halaqa.is_private || (requests.length === 0 && !error)) return null;

  async function decide(requestId, approve) {
    setBusyId(requestId);
    setError(null);
    try {
      if (approve) await approveJoinRequest(halaqa.id, requestId);
      else await rejectJoinRequest(halaqa.id, requestId);
      await load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mb-6 max-w-[560px]">
      <h2 className="seclabel">Requests to join</h2>
      {error && <ErrorMessage message={error} />}
      {requests.map((r) => (
        <div key={r.id} className="flex items-center gap-3 border-b border-hair py-3">
          <span className="font-serif text-[15px] text-ink">{r.name}</span>
          <span className="ml-auto flex gap-2">
            <button
              type="button"
              className="btn-ghost"
              disabled={busyId === r.id}
              onClick={() => decide(r.id, true)}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn-ghost"
              disabled={busyId === r.id}
              onClick={() => decide(r.id, false)}
            >
              Reject
            </button>
          </span>
        </div>
      ))}
    </section>
  );
}

/* ── Page ───────────────────────────────────────────────── */

export default function HalaqaDetail() {
  const { id } = useParams();
  const [halaqa, setHalaqa] = useState(null);
  const [isMember, setIsMember] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("posts");
  const [busy, setBusy] = useState(false);
  const [genderPromptOpen, setGenderPromptOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  // this page doesn't remount across /halaqas/:id navigations, so a lingering
  // "prayer" tab from a previous circle could leak into one with prayer_mode
  // NULL and fire an API call that circle shouldn't see
  useEffect(() => {
    setTab("posts");
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        const [h, mine] = await Promise.all([getHalaqa(id), getMyHalaqas(1, 50)]);
        setHalaqa(h);
        setIsMember(mine.some((m) => m.id === h.id));
      } catch (err) {
        if (err.response?.status === 404) setNotFound(true);
        else setError(apiErrorMessage(err));
      }
    })();
  }, [id]);

  async function toggleMembership() {
    setBusy(true);
    try {
      if (isMember) {
        await leaveHalaqa(halaqa.id);
        setIsMember(false);
      } else if (halaqa.is_private) {
        // private circle: create a request instead of joining immediately
        const res = await joinHalaqa(halaqa.id);
        if (res?.status === "requested") {
          setRequested(true);
        } else {
          setIsMember(true);
        }
      } else {
        await joinHalaqa(halaqa.id);
        setIsMember(true);
      }
      setHalaqa(await getHalaqa(id)); // refresh member_count
      setError(null);
    } catch (err) {
      if (!isMember && err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptOpen(true);
      } else if (err.response?.status === 409 && halaqa.is_private) {
        setRequested(true);
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        <EmptyState
          message="This circle doesn't exist — it may have been removed."
          action={
            <Link to="/halaqas" className="btn-ghost inline-block">
              Find another circle
            </Link>
          }
        />
      </div>
      </div>
    );
  }

  if (!halaqa) {
    return (
      <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
        <div className="mx-auto max-w-[860px] space-y-4">
          {error ? (
            <ErrorMessage message={error} />
          ) : (
            <>
              <SkeletonCard lines={4} />
              <SkeletonList count={2} lines={3} />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        <header className="max-w-[560px] border-b border-hair pb-[22px]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-serif text-[23px] leading-tight">{halaqa.name}</h1>
              <p className="mt-0.5 text-[12.5px] text-mute">
                {modeLabel(halaqa.prayer_mode)}
                {halaqa.is_private ? "Private" : "Public"} · {halaqa.member_count} member
                {halaqa.member_count === 1 ? "" : "s"}
              </p>
              {halaqa.description && (
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-soft">
                  {halaqa.description}
                </p>
              )}
              <p className="mt-2.5 text-[11px] text-mute">
                Started by {halaqa.creator_name} ·{" "}
                {new Date(halaqa.created_at).toLocaleDateString()}
              </p>
            </div>

            {isMember !== null && !requested && (
              <button
                onClick={toggleMembership}
                disabled={busy}
                className="btn-ghost flex shrink-0 items-center gap-2"
              >
                {busy && <LoadingSpinner size="sm" />}
                {isMember ? "Leave" : halaqa.is_private ? "Request to join" : "Join"}
              </button>
            )}
            {requested && (
              <span className="shrink-0 text-[11.5px] text-mute">
                Request sent — waiting for the creator
              </span>
            )}
          </div>
          {error && <div className="mt-3"><ErrorMessage message={error} /></div>}
        </header>

        {/* Selection is an ink rail, the same treatment the sidebar nav uses —
            "which tab am I on" is not prayed/earned/today, so it never takes
            the accent. */}
        <div className="mb-6 flex max-w-[560px] border-b border-hair">
          {(halaqa.prayer_mode ? ["posts", "prayer", "questions", "goals"] : ["posts", "questions", "goals"]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-current={tab === t ? "page" : undefined}
              className={`min-h-[44px] px-4 text-[13px] capitalize transition-colors ${
                tab === t
                  ? "text-ink shadow-[inset_0_-2px_0_theme(colors.ink)]"
                  : "text-mute hover:text-soft"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

      {tab === "posts" ? (
        <>
          {isMember && <QuestionCard halaqa={halaqa} />}
          <JoinRequestsSection halaqa={halaqa} />
          <PostsTab halaqa={halaqa} isMember={isMember} />
        </>
      ) : tab === "prayer" ? (
        isMember ? (
          <PrayerSection halaqa={halaqa} />
        ) : (
          <p className="panel max-w-[560px] px-4 py-3 text-[12.5px] text-mute">
            Join this circle to check in with it.
          </p>
        )
      ) : tab === "questions" ? (
        <QuestionHistory halaqa={halaqa} />
      ) : (
        <GoalsTab halaqa={halaqa} />
      )}

      <GenderPromptModal
        isOpen={genderPromptOpen}
        circleGender={halaqa.gender}
        onClose={() => setGenderPromptOpen(false)}
        onDone={() => {
          setGenderPromptOpen(false);
          toggleMembership();
          }}
        />
      </div>
    </div>
  );
}
