import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import ErrorMessage from "../components/common/ErrorMessage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import PrayerTimesCard from "../components/prayer/PrayerTimesCard";
import { getMyHalaqas } from "../api/halaqas";
import { getMyGoals, getGoalStats } from "../api/goals";
import { updateMe } from "../api/auth";
import { apiErrorMessage } from "../api/client";
import { useAuthStore } from "../store/authStore";

function StatCard({ value, label }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 text-center">
      {value === undefined ? (
        <div className="mx-auto h-8 w-12 animate-pulse rounded bg-raised" />
      ) : (
        <p className="font-mono text-2xl font-semibold">{value === 0 ? "—" : value}</p>
      )}
      <p className="mt-1 text-xs text-text-muted">{label}</p>
    </div>
  );
}

function EditProfileForm({ onDone }) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.name ?? "");
  const [timezone, setTimezone] = useState(user?.timezone ?? "");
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
        timezone: timezone.trim(),
        gender: gender || undefined, // never sends "" — the API has no "unset" value
      });
      setUser(updated);
      setSaved(true);
      setTimeout(onDone, 2000); // show "✓ Saved" then collapse
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4 rounded-xl border border-border bg-surface p-5 text-left">
      <div>
        <label htmlFor="profile-name" className="label">Name</label>
        <input
          id="profile-name"
          type="text"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="profile-tz" className="label">Timezone</label>
        <input
          id="profile-tz"
          type="text"
          className="input"
          placeholder="e.g. Asia/Karachi"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          required
        />
        <p className="mt-1.5 text-xs text-text-muted">Use IANA timezone format</p>
      </div>
      <div>
        <label htmlFor="profile-gender" className="label">Gender</label>
        <select
          id="profile-gender"
          className="input"
          value={gender}
          onChange={(e) => setGender(e.target.value)}
        >
          <option value="">Not set</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <p className="mt-1.5 text-xs text-text-muted">
          Needed to join or create gender-specific circles
        </p>
      </div>

      <ErrorMessage message={error} />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading || saved || !name.trim() || !timezone.trim()}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-background transition hover:bg-primary-hover disabled:opacity-60"
        >
          {loading ? <LoadingSpinner size="sm" /> : saved ? "✓ Saved" : "Save"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="min-h-[44px] flex-1 rounded-xl border border-border text-sm font-medium text-text-secondary transition hover:bg-raised"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const [halaqas, setHalaqas] = useState(null);
  const [goals, setGoals] = useState(null);
  const [checkins, setCheckins] = useState(); // {total, longest}
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [mine, myGoals] = await Promise.all([getMyHalaqas(1, 50), getMyGoals(1, 100)]);
        setHalaqas(mine);
        setGoals(myGoals);
        // all stat calls fire at once — never sequentially
        const stats = await Promise.all(myGoals.map((g) => getGoalStats(g.id)));
        setCheckins({
          total: stats.reduce((sum, s) => sum + s.total_checkins, 0),
          longest: stats.reduce((max, s) => Math.max(max, s.longest_streak), 0),
        });
      } catch (err) {
        setError(apiErrorMessage(err));
      }
    })();
  }, []);

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : null;

  return (
    <div className="mx-auto max-w-[600px] space-y-6 p-4 md:p-6">
      {/* avatar section */}
      <section className="rounded-xl border border-border bg-surface p-6 text-center">
        <div className="flex justify-center">
          <Avatar name={user?.name || "?"} size="xl" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">{user?.name}</h1>
        <p className="text-sm text-text-muted">{user?.email}</p>
        {memberSince && (
          <p className="mt-1 text-xs text-text-muted">Member since {memberSince}</p>
        )}

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="mt-4 min-h-[44px] rounded-full border border-border px-6 text-sm font-medium text-text-secondary transition hover:bg-raised hover:text-text-primary"
          >
            Edit profile
          </button>
        ) : (
          <EditProfileForm onDone={() => setEditing(false)} />
        )}
      </section>

      {error && <ErrorMessage message={error} />}

      <PrayerTimesCard />

      {/* stats row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard value={halaqas?.length} label="Halaqas joined" />
        <StatCard value={goals?.length} label="Active goals" />
        <StatCard value={checkins?.total} label="Total check-ins" />
        <StatCard value={checkins?.longest} label="Longest streak" />
      </div>

      {/* my halaqas compact list */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            My Halaqas
          </h2>
          {halaqas?.length > 5 && (
            <Link to="/halaqas" className="text-xs text-primary hover:text-primary-hover">
              View all →
            </Link>
          )}
        </div>

        {!halaqas && !error && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl border border-border bg-surface" />
            ))}
          </div>
        )}
        {halaqas?.length === 0 && (
          <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-muted">
            You haven't joined any halaqas yet.{" "}
            <Link to="/halaqas" className="text-primary hover:text-primary-hover">
              Find your circle
            </Link>
          </p>
        )}
        <ul className="space-y-2">
          {halaqas?.slice(0, 5).map((h) => (
            <li key={h.id}>
              <Link
                to={`/halaqas/${h.id}`}
                className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 transition hover:bg-raised"
              >
                <span className="min-w-0 truncate text-sm font-medium">{h.name}</span>
                <span className="shrink-0 text-xs text-text-muted">
                  {h.member_count} member{h.member_count === 1 ? "" : "s"}{" "}
                  {h.is_private ? "🔒" : "🌍"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
