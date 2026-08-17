import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PrayerTimeStrip from "../components/prayer/PrayerTimeStrip";
import PrayerCircleDay from "../components/prayer/PrayerCircleDay";
import ErrorMessage from "../components/common/ErrorMessage";
import { getMyHalaqas } from "../api/halaqas";
import { getPrayerDayState, getMyPrayerTimes } from "../api/prayer";
import { apiErrorMessage } from "../api/client";
import { circleNeedsYou, circlePrayers, isSinglePrayerMode } from "../utils/prayer";
import { useAuthStore } from "../store/authStore";

/**
 * Home is every circle you're accountable to, today — one compact row each.
 *
 * There is no batched endpoint for "today's state across my circles": GET
 * /me/halaqas returns membership rows only (name, mode, member count — see
 * schemas/halaqa.py), no prayer-day-state or streak. Each circle's state,
 * including circle_streak/personal_streak, is server-computed per halaqa by
 * GET /halaqas/{id}/prayer-day-state (require_member gates it per circle),
 * so N circles cost N calls; loadCircles fires them with Promise.all rather
 * than in series.
 *
 * Rows are ranked by circleNeedsYou(): a circle still waiting on you — not
 * yet earned today, window still open — sorts above one you've already
 * settled or can no longer affect. Ties keep their original order (each
 * bucket built with filter(), which preserves it) rather than falling back
 * to alphabetical or join-date, on the theory that what still needs you is
 * more useful at a glance than either.
 */
export default function Home() {
  const user = useAuthStore((s) => s.user);
  const [circles, setCircles] = useState(null); // null = first load in flight
  const [times, setTimes] = useState(null);
  const [needsLocation, setNeedsLocation] = useState(false);
  const [error, setError] = useState(null);

  const loadCircles = useCallback(async () => {
    try {
      const all = await getMyHalaqas(1, 50);
      const prayerCircles = all.filter((h) => h.prayer_mode);
      const states = await Promise.all(
        prayerCircles.map((h) => getPrayerDayState(h.id).catch(() => null))
      );
      setCircles(prayerCircles.map((h, i) => ({ halaqa: h, dayState: states[i] })));
      setError(null);
    } catch (err) {
      setCircles([]);
      setError(apiErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadCircles();
  }, [loadCircles]);

  useEffect(() => {
    (async () => {
      try {
        setTimes(await getMyPrayerTimes());
        setNeedsLocation(false);
      } catch (err) {
        // not an error state — the member simply hasn't picked a city
        if (err.response?.data?.detail?.code === "LOCATION_NOT_SET") setNeedsLocation(true);
      }
    })();
  }, []);

  const orderedCircles = useMemo(() => {
    const loaded = (circles ?? []).filter((c) => c.dayState);
    const needsYou = loaded.filter((c) =>
      circleNeedsYou(c.halaqa, c.dayState, user?.id, user?.timezone)
    );
    const settled = loaded.filter(
      (c) => !circleNeedsYou(c.halaqa, c.dayState, user?.id, user?.timezone)
    );
    return [...needsYou, ...settled];
  }, [circles, user?.id, user?.timezone]);

  // the strip highlights the prayer the first single-prayer circle observes;
  // with several circles in different modes this is necessarily a pick, not
  // a synthesis — the strip has one row of five prayers, not one per circle
  const focusCircle = orderedCircles.find(({ halaqa }) => isSinglePrayerMode(halaqa.prayer_mode));
  const focusPrayer = focusCircle ? circlePrayers(focusCircle.halaqa.prayer_mode)[0] : null;
  const focusPrayed = Boolean(
    focusCircle?.dayState.members.find((m) => m.user_id === user?.id)?.checked_in
  );

  return (
    <div className="min-h-screen bg-ground px-[30px] py-[26px] text-ink">
      <div className="mx-auto max-w-[860px]">
        {times && (
          <PrayerTimeStrip times={times} focusPrayer={focusPrayer} prayed={focusPrayed} />
        )}

        {needsLocation && (
          <p className="mb-[22px] max-w-[560px] rounded-sharp border border-hair px-4 py-3 text-[12.5px] text-mute">
            Set your city on your{" "}
            <Link to="/profile" className="text-soft underline underline-offset-2 hover:text-ink">
              profile
            </Link>{" "}
            to see today's prayer times.
          </p>
        )}

        {error && <ErrorMessage message={error} />}

        {!circles && (
          <div className="max-w-[560px] animate-pulse space-y-3">
            <div className="h-5 w-56 bg-raise" />
            <div className="h-5 w-72 bg-raise" />
          </div>
        )}

        {circles?.length === 0 && (
          <div className="max-w-[560px] rounded-sharp border border-dashed border-edge p-[34px] text-center">
            <p className="mb-1.5 text-sm text-soft">You're not in a prayer circle yet.</p>
            <Link to="/halaqas" className="text-[13px] text-soft underline underline-offset-2 hover:text-ink">
              Find your circle
            </Link>
          </div>
        )}

        <div className="max-w-[560px] divide-y divide-hair">
          {orderedCircles.map(({ halaqa, dayState }) => (
            <div key={halaqa.id} className="py-4 first:pt-0 last:pb-0">
              <PrayerCircleDay
                halaqa={halaqa}
                dayState={dayState}
                currentUserId={user?.id}
                timezone={user?.timezone}
                onCheckedIn={loadCircles}
                mode="compact"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
