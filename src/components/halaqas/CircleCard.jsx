import { Link } from "react-router-dom";
import { circlePrayers, isSinglePrayerMode, prayerLabel } from "../../utils/prayer";

/**
 * A circle in a list. The badge states the bar before you open it — which
 * prayer commitment the circle keeps, and whether it's private.
 *
 * Note the button copy. The prototype says "Request to join", on the
 * reasoning that private accountability shouldn't be one-click — but the
 * backend's POST /halaqas/{id}/join admits you immediately, with no request
 * or approval step anywhere in the model. Labelling an instant join as a
 * request would be a straightforward lie to the person tapping it, so this
 * says "Join" until an approval flow exists. See the handoff notes.
 */
function modeBadge(prayerMode) {
  if (!prayerMode) return null;
  if (isSinglePrayerMode(prayerMode)) return prayerLabel(circlePrayers(prayerMode)[0]);
  return "All five";
}

export default function CircleCard({ halaqa, isMember, onJoin, joining, requested }) {
  const mode = modeBadge(halaqa.prayer_mode);
  const badge = [mode, halaqa.is_private ? "private" : "public"].filter(Boolean).join(" · ");

  return (
    <div className="panel mb-3 max-w-[560px] px-[18px] py-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-base text-ink">{halaqa.name}</span>
        <span className="flex-none text-[10px] uppercase tracking-tag text-mute">{badge}</span>
      </div>

      {halaqa.description && (
        <p className="mb-3.5 mt-1.5 text-[12.5px] leading-relaxed text-soft">
          {halaqa.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11.5px] text-mute">
          {halaqa.member_count} member{halaqa.member_count === 1 ? "" : "s"}
        </span>
        {isMember ? (
          <Link to={`/halaqas/${halaqa.id}`} className="btn-ghost">
            Open
          </Link>
        ) : requested ? (
          <span className="text-[11.5px] text-mute">Request sent — waiting for the creator</span>
        ) : (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onJoin(halaqa)}
            disabled={joining}
          >
            {joining ? "Requesting…" : halaqa.is_private ? "Request to join" : "Join"}
          </button>
        )}
      </div>
    </div>
  );
}
