import RosterRow from "./RosterRow";
import { dayWindowClosed } from "../../utils/prayer";

/**
 * The circle's day, one row per member.
 *
 * checked_in / shielded / pending only — the API omits per-prayer detail for
 * everyone but the caller, and this component never reads a `prayers` field,
 * so there is no code path that could render it even if one appeared.
 *
 * Shares RosterRow with Home so the three states and their wording stay
 * identical wherever the circle is shown; the old ✓ / 🛡 / ○ legend is gone
 * with the rest of the emoji, since named states need no key.
 */
export default function PrayerMemberGrid({ members, currentUserId, prayerMode, timezone }) {
  const closed = dayWindowClosed(prayerMode, timezone);
  const earnedLabel = prayerMode === "all_five" ? "Day earned" : "Prayed";
  const waitingLabel = prayerMode === "all_five" ? "Not yet" : "Waiting";

  return (
    <section>
      <h2 className="mb-2.5 text-[10px] uppercase tracking-label text-mute">Circle today</h2>
      {members.map((m) => (
        <RosterRow
          key={m.user_id}
          name={m.user_id === currentUserId ? `${m.name} (you)` : m.name}
          prayed={m.checked_in || m.shielded}
          shielded={m.shielded}
          windowClosed={closed}
          labels={{ prayed: earnedLabel, waiting: waitingLabel }}
        />
      ))}
    </section>
  );
}
