import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PrayerTimesCard from "../components/prayer/PrayerTimesCard";
import RosterRow from "../components/prayer/RosterRow";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import PostCard from "../components/posts/PostCard";
import StandaloneComposer from "../components/posts/StandaloneComposer";
import { getMyHalaqas } from "../api/halaqas";
import { getMyPosts, deletePost } from "../api/posts";
import { updateMe } from "../api/auth";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

/**
 * The four tiles are prayer-anchored by design (days earned, current streak,
 * longest run, shields left) — but none of those numbers exist yet. The
 * live app's only stats endpoint counts GOAL check-ins, which is why a real
 * prayer-circle member currently sees dashes: prayer check-ins contribute
 * nothing to it.
 *
 * So the tiles render their labels with an em dash rather than borrowing the
 * goal numbers, which would be wrong in a way nobody could see. The
 * drilldowns the prototype shows are part of the same deferred work.
 */
function StatTile({ label }) {
  return (
    <div className="flex-1 border-r border-hair p-4 text-center last:border-r-0">
      <div className="font-serif text-[22px] text-mute" title="Not computed yet">
        —
      </div>
      <div className="mt-1.5 text-[10px] uppercase tracking-tag text-mute">{label}</div>
    </div>
  );
}

function EditProfileForm({ onDone }) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.name ?? "");
  const [gender, setGender] = useState(user?.gender ?? "");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const updated = await updateMe({
        name: name.trim(),
        gender: gender || undefined, // never sends "" — the API has no "unset" value
      });
      setUser(updated);
      setSaved(true);
      setTimeout(onDone, 1500);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel mt-4 max-w-[560px] space-y-3.5 p-[18px] text-left">
      <div>
        <label htmlFor="profile-name" className="fieldlabel">Name</label>
        <input
          id="profile-name"
          type="text"
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="profile-gender" className="fieldlabel">Gender</label>
        <select
          id="profile-gender"
          className="field"
          value={gender}
          onChange={(e) => setGender(e.target.value)}
        >
          <option value="">Not set</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <p className="mt-1.5 text-[11px] text-mute">
          Needed to join or create gender-specific circles
        </p>
      </div>

      <ErrorMessage message={error} />

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={loading || saved || !name.trim()} className="btn-accent flex-1">
          {loading ? <LoadingSpinner size="sm" /> : saved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={onDone} className="btn-ghost flex-1 py-3">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const [halaqas, setHalaqas] = useState(null);
  const [myPosts, setMyPosts] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    getMyHalaqas(1, 50).then(setHalaqas).catch((err) => setError(apiErrorMessage(err)));
    getMyPosts(1, 50).then(setMyPosts).catch((err) => setError(apiErrorMessage(err)));
  }, []);

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : null;

  return (
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        <h1 className="mb-[22px] font-serif text-[23px] leading-tight">Profile</h1>

        <div className="flex max-w-[560px] items-center gap-[18px] border-b border-hair pb-[22px]">
          <div className="relative">
            <span
              className="grid h-16 w-16 place-items-center rounded-full bg-raise font-serif text-[26px] text-soft"
              aria-hidden="true"
            >
              {(user?.name?.trim()?.[0] ?? "?").toUpperCase()}
            </span>
            {/* photo upload is out of scope for this pass */}
            <span
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-edge bg-raise px-2 py-0.5 text-[9px] uppercase tracking-tag text-mute"
              title="Photo upload isn't built yet"
            >
              Soon
            </span>
          </div>
          <div className="min-w-0">
            <div className="truncate font-serif text-[22px]">{user?.name}</div>
            <div className="mt-0.5 truncate text-[12px] text-mute">{user?.email}</div>
            {memberSince && (
              <div className="mt-0.5 text-[11px] text-mute">In the circle since {memberSince}</div>
            )}
          </div>
        </div>

        <div className="my-[22px] flex max-w-[560px] overflow-hidden rounded-sharp border border-hair">
          <StatTile label="Days earned" />
          <StatTile label="Current streak" />
          <StatTile label="Longest run" />
          <StatTile label="Shields left" />
        </div>
        <p className="-mt-3 mb-6 max-w-[560px] text-[11px] text-mute">
          These four count prayers, not goals — the numbers need backend work before they can
          be shown.
        </p>

        {!editing ? (
          <button onClick={() => setEditing(true)} className="btn-ghost">
            Edit profile
          </button>
        ) : (
          <EditProfileForm onDone={() => setEditing(false)} />
        )}

        <h2 className="seclabel">Prayer times · today</h2>
        <PrayerTimesCard />

        <h2 className="seclabel">Your halaqas</h2>
        {error && <ErrorMessage message={error} />}
        <div className="max-w-[560px]">
          {halaqas?.length === 0 && (
            <p className="rounded-sharp border border-dashed border-edge p-[34px] text-center text-[13px] text-mute">
              You haven't joined a circle yet.{" "}
              <Link to="/halaqas" className="text-ink underline underline-offset-2">
                Find your circle
              </Link>
            </p>
          )}
          {halaqas?.map((h) => (
            <Link key={h.id} to={`/halaqas/${h.id}`} className="block transition-colors hover:bg-raise">
              <RosterRow
                name={h.name}
                detail={`${h.member_count} member${h.member_count === 1 ? "" : "s"}`}
                trailing="Open →"
              />
            </Link>
          ))}
        </div>

        <h2 className="seclabel">My posts</h2>
        <div className="max-w-[560px] space-y-4">
          <StandaloneComposer onPosted={(post) => setMyPosts((ps) => [post, ...(ps ?? [])])} />
          {myPosts?.length === 0 && (
            <p className="rounded-sharp border border-dashed border-edge p-[34px] text-center text-[13px] text-mute">
              Nothing you've written yet. Public posts appear in the feed on Home; private
              ones stay here.
            </p>
          )}
          {myPosts?.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              showHalaqa={false}
              canEdit
              canDelete
              onUpdated={(p) => setMyPosts((ps) => ps.map((x) => (x.id === p.id ? p : x)))}
              onDelete={(p) => { setDeleteError(null); setDeleteTarget(p); }}
            />
          ))}
        </div>

        <ConfirmDeleteModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={async () => {
            setDeleting(true);
            setDeleteError(null);
            try {
              await deletePost(deleteTarget.id);
              setMyPosts((ps) => ps.filter((p) => p.id !== deleteTarget.id));
              setDeleteTarget(null);
            } catch (err) {
              setDeleteError(apiErrorMessage(err));
            } finally {
              setDeleting(false);
            }
          }}
          title="Delete post"
          message="Delete this post? Its comments will be removed too."
          deleting={deleting}
          error={deleteError}
        />
      </div>
    </div>
  );
}
