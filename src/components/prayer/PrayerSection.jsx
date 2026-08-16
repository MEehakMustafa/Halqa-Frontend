import { useCallback, useEffect, useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import PrayerCheckInCard from "./PrayerCheckInCard";
import PrayerStreaks from "./PrayerStreaks";
import PrayerMemberGrid from "./PrayerMemberGrid";
import { getPrayerDayState } from "../../api/prayer";
import { apiErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/authStore";

/** Full prayer experience for a circle's detail page: check-in card, circle
 * streak/shield, and the member day-grid — all backed by one shared fetch
 * of prayer-day-state so a check-in refresh keeps everything in sync. */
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

  const mine = dayState && user ? dayState.members.find((m) => m.user_id === user.id) : null;

  return (
    <div className="max-w-[560px] space-y-6">
      <PrayerCheckInCard
        halaqaId={halaqa.id}
        prayerMode={halaqa.prayer_mode}
        prayersDone={mine?.prayers}
        timezone={user?.timezone}
        onCheckedIn={load}
      />
      {dayState && (
        <PrayerMemberGrid
          members={dayState.members}
          currentUserId={user?.id}
          prayerMode={halaqa.prayer_mode}
          timezone={user?.timezone}
        />
      )}
      {dayState && (
        <PrayerStreaks
          circleStreak={dayState.circle_streak}
          personalStreak={dayState.personal_streak}
          shieldAvailable={dayState.shield_available}
        />
      )}
    </div>
  );
}
