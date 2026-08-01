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
} from "../api/halaqas";
import { getGoalStats } from "../api/goals";
import { deletePost } from "../api/posts";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

const PAGE_SIZE = 20;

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
      <EmptyState
        icon="🔒"
        message="This halaqa is private. Join to see what's shared inside."
      />
    );
  }

  return (
    <div className="space-y-4">
      {isMember ? (
        <PostComposer halaqaId={halaqa.id} onPosted={(post) => setPosts((p) => [post, ...(p ?? [])])} />
      ) : (
        <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-secondary">
          Join this halaqa to post.
        </p>
      )}

      {error && <ErrorMessage message={error} />}
      {!posts && !error && <SkeletonList count={3} lines={3} />}
      {posts?.length === 0 && (
        <EmptyState icon="🌱" message="No posts yet. Start the conversation." />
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
          className="mx-auto flex min-h-[44px] items-center gap-2 rounded-full border border-border px-5 text-sm text-text-secondary transition hover:bg-raised hover:text-text-primary disabled:opacity-60"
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
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{goal.title}</p>
          <p className="text-xs text-text-muted">{goal.owner_name}</p>
        </div>
        {stats ? (
          <StreakBadge streak={stats.current_streak} />
        ) : statsError ? (
          <span className="text-xs text-error">{statsError}</span>
        ) : (
          <span className="h-4 w-16 animate-pulse rounded bg-raised" />
        )}
      </div>

      {goal.target_days && stats && (
        <div className="mt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${Math.round((stats.completion_rate ?? 0) * 100)}%` }}
            />
          </div>
          <p className="mt-1 font-mono text-xs text-text-muted">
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
    return <EmptyState icon="🔒" message="This halaqa is private. Join to see shared goals." />;
  }

  return (
    <div className="space-y-4">
      {error && <ErrorMessage message={error} />}
      {!goals && !error && <SkeletonList count={2} lines={2} />}
      {goals?.length === 0 && <EmptyState icon="🎯" message="No shared goals yet." />}
      {goals?.map((goal) => (
        <HalaqaGoalCard key={goal.id} goal={goal} />
      ))}
    </div>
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
      if (isMember) await leaveHalaqa(halaqa.id);
      else await joinHalaqa(halaqa.id);
      setIsMember(!isMember);
      setHalaqa(await getHalaqa(id)); // refresh member_count
      setError(null);
    } catch (err) {
      if (!isMember && err.response?.data?.detail?.code === "GENDER_REQUIRED") {
        setGenderPromptOpen(true);
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon="🌫️"
          message="This halaqa doesn't exist — it may have been removed."
          action={
            <Link
              to="/halaqas"
              className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-background transition hover:bg-primary-hover"
            >
              Browse halaqas
            </Link>
          }
        />
      </div>
    );
  }

  if (!halaqa) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4 md:p-6">
        {error ? (
          <ErrorMessage message={error} />
        ) : (
          <>
            <SkeletonCard lines={4} />
            <SkeletonList count={2} lines={3} />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <header className="rounded-xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{halaqa.name}</h1>
              <span className="rounded-full bg-raised px-2.5 py-0.5 text-xs text-text-secondary">
                {halaqa.is_private ? "🔒 Private" : "🌍 Public"}
              </span>
            </div>
            {halaqa.description && (
              <p className="mt-2 text-text-secondary">{halaqa.description}</p>
            )}
            <p className="mt-3 text-xs text-text-muted">
              {halaqa.member_count} member{halaqa.member_count === 1 ? "" : "s"} · Created by{" "}
              {halaqa.creator_name} · {new Date(halaqa.created_at).toLocaleDateString()}
            </p>
          </div>

          {isMember !== null && (
            <button
              onClick={toggleMembership}
              disabled={busy}
              className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition disabled:opacity-60 ${
                isMember
                  ? "border border-border text-text-secondary hover:border-error/50 hover:text-error"
                  : "bg-primary text-background hover:bg-primary-hover"
              }`}
            >
              {busy && <LoadingSpinner size="sm" />}
              {isMember ? "Leave" : "Join"}
            </button>
          )}
        </div>
        {error && <div className="mt-3"><ErrorMessage message={error} /></div>}
      </header>

      <div className="flex gap-1 rounded-xl border border-border bg-surface p-1">
        {(halaqa.prayer_mode ? ["posts", "prayer", "questions", "goals"] : ["posts", "questions", "goals"]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`min-h-[44px] flex-1 rounded-lg py-2 text-sm font-medium capitalize transition ${
              tab === t ? "bg-raised text-text-primary" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "posts" ? (
        <>
          {isMember && <QuestionCard halaqa={halaqa} />}
          <PostsTab halaqa={halaqa} isMember={isMember} />
        </>
      ) : tab === "prayer" ? (
        isMember ? (
          <PrayerSection halaqa={halaqa} />
        ) : (
          <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-secondary">
            Join this halaqa to check in.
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
  );
}
