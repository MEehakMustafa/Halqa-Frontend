import { useCallback, useEffect, useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import PrayerCircleDay from "./PrayerCircleDay";
import { getPrayerDayState } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/authStore";

/** Fetches one circle's prayer-day-state and renders the full view — check-in
 * target(s), roster, streaks — reloading on every check-in so the roster and
 * streaks stay in sync with what was just marked. */
export default function PrayerSection({ halaqa }) {
  const user = useAuthStore((s) => s.user);
  const [dayState, setDayState] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await getPrayerDayState(halaqa.id);
      setDayState(d);
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }, [halaqa.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!dayState) {
    return (
      <div className="max-w-[560px] animate-pulse space-y-3">
        <div className="h-16 bg-raise" />
        <div className="h-24 bg-raise" />
      </div>
    );
  }

  return (
    <PrayerCircleDay
      halaqa={halaqa}
      dayState={dayState}
      currentUserId={user?.id}
      timezone={user?.timezone}
      onCheckedIn={load}
      mode="full"
    />
  );
}
