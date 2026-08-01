import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/posts/PostCard";
import GoalsWidget from "../components/home/GoalsWidget";
import PrayerWidget from "../components/home/PrayerWidget";
import DiscoverWidget from "../components/home/DiscoverWidget";
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { SkeletonList } from "../components/common/Skeleton";
import { getFeed, deletePost } from "../api/posts";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

const PAGE_SIZE = 20;

export default function Home() {
  const user = useAuthStore((s) => s.user);
  const [posts, setPosts] = useState(null); // null = first load in flight
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const loadFeed = useCallback(async (pageNum) => {
    try {
      const data = await getFeed(pageNum, PAGE_SIZE);
      setHasMore(data.length === PAGE_SIZE);
      setPosts((prev) => (pageNum === 1 ? data : [...(prev ?? []), ...data]));
      setPage(pageNum);
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadFeed(1);
  }, [loadFeed]);

  async function loadMore() {
    setLoadingMore(true);
    await loadFeed(page + 1);
    setLoadingMore(false);
  }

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

  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-4 md:p-6 lg:grid-cols-3">
      {/* main feed */}
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-lg font-semibold">Your Halaqas</h1>

        {error && <ErrorMessage message={error} />}
        {!posts && !error && <SkeletonList count={3} lines={3} />}
        {posts?.length === 0 && (
          <EmptyState
            icon="🕌"
            message="Join a halaqa to see posts here."
            action={
              <Link
                to="/halaqas"
                className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-background transition hover:bg-primary-hover"
              >
                Find your circle
              </Link>
            }
          />
        )}

        {posts?.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            canEdit={user?.id === post.author_id}
            canDelete={user?.id === post.author_id}
            onUpdated={(p) => setPosts((ps) => ps.map((x) => (x.id === p.id ? p : x)))}
            onDelete={(p) => { setDeleteError(null); setDeleteTarget(p); }}
          />
        ))}

        {hasMore && (
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="mx-auto flex min-h-[44px] items-center gap-2 rounded-full border border-border px-5 text-sm text-text-secondary transition hover:bg-raised hover:text-text-primary disabled:opacity-60"
          >
            {loadingMore && <LoadingSpinner size="sm" />}
            Load more
          </button>
        )}
      </div>

      {/* right column */}
      <div className="space-y-4">
        <PrayerWidget />
        <GoalsWidget />
        <DiscoverWidget onJoined={() => loadFeed(1)} />
      </div>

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
