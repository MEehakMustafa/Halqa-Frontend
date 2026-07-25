import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PrayerCheckInCard from "../prayer/PrayerCheckInCard";
import { getMyHalaqas } from "../../api/halaqas";
import { getPrayerDayState } from "../../api/prayer";
import { useAuthStore } from "../../store/authStore";

/**
 * Puts the check-in one tap from the Home landing page — HalaqaDetail's
 * "prayer" tab is otherwise 2+ taps away (Halaqas nav -> circle -> tab),
 * which blows the <=2-taps-to-checked-in requirement. Renders nothing
 * (no placeholder) if the member has no prayer circles.
 */
export default function PrayerWidget() {
  const user = useAuthStore((s) => s.user);
  const [circles, setCircles] = useState(null); // [{ halaqa, dayState }] | null while loading

  useEffect(() => {
    (async () => {
      try {
        const all = await getMyHalaqas(1, 50);
        const prayerCircles = all.filter((h) => h.prayer_mode);
        const states = await Promise.all(
          prayerCircles.map((h) => getPrayerDayState(h.id).catch(() => null))
        );
        setCircles(prayerCircles.map((h, i) => ({ halaqa: h, dayState: states[i] })));
      } catch {
        setCircles([]);
      }
    })();
  }, []);

  if (!circles || circles.length === 0) return null;

  return (
    <section className="space-y-4">
      {circles.map(({ halaqa, dayState }) => (
        <div key={halaqa.id} className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <Link to={`/halaqas/${halaqa.id}`} className="truncate text-sm font-medium hover:text-primary">
              {halaqa.name}
            </Link>
            {dayState && (
              <span className="shrink-0 font-mono text-xs text-text-secondary">
                {dayState.circle_streak} day{dayState.circle_streak === 1 ? "" : "s"} <span aria-hidden="true">🔥</span>
              </span>
            )}
          </div>
          <PrayerCheckInCard
            halaqaId={halaqa.id}
            prayerMode={halaqa.prayer_mode}
            prayersDone={dayState?.members.find((m) => m.user_id === user?.id)?.prayers}
            timezone={user?.timezone}
          />
        </div>
      ))}
    </section>
  );
}
