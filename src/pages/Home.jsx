import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PrayerTimeStrip from "../components/prayer/PrayerTimeStrip";
import SinglePrayerCircle from "../components/prayer/SinglePrayerCircle";
import AllFiveCircle from "../components/prayer/AllFiveCircle";
import ErrorMessage from "../components/common/ErrorMessage";
import { getMyHalaqas } from "../api/halaqas";
import { getPrayerDayState, getMyPrayerTimes } from "../api/prayer";
import { apiErrorMessage } from "../api/client";
import { circlePrayers, isSinglePrayerMode } from "../utils/prayer";
import { useAuthStore } from "../store/authStore";

/**
 * Home is the circle you're accountable to, today.
 *
 * The prayer-time strip is per-member (one location, one clock), so it sits
 * once at the top. Each prayer circle then gets its own block below — most
 * members have exactly one, which is the case the prototype draws.
 *
 * A circle's mode picks its block: single-prayer gets one large target,
 * all-five gets the five-row panel that credits the day at 4 of 5.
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

  // the strip highlights the prayer the first single-prayer circle observes
  const focusCircle = circles?.find(
    ({ halaqa, dayState }) => dayState && isSinglePrayerMode(halaqa.prayer_mode)
  );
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
            <div className="h-6 w-56 bg-raise" />
            <div className="h-3 w-72 bg-raise" />
            <div className="h-40 bg-raise" />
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

        <div className="space-y-10">
          {circles?.map(({ halaqa, dayState }) => {
            if (!dayState) return null;

            if (isSinglePrayerMode(halaqa.prayer_mode)) {
              return (
                <SinglePrayerCircle
                  key={halaqa.id}
                  halaqa={halaqa}
                  dayState={dayState}
                  currentUserId={user?.id}
                  timezone={user?.timezone}
                  onCheckedIn={loadCircles}
                />
              );
            }

            return (
              <AllFiveCircle
                key={halaqa.id}
                halaqa={halaqa}
                dayState={dayState}
                currentUserId={user?.id}
                timezone={user?.timezone}
                onCheckedIn={loadCircles}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
