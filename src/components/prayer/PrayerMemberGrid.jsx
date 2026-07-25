import Avatar from "../common/Avatar";

/**
 * checked_in / shielded / pending only — the API omits per-prayer detail
 * for everyone but the caller, and this component never reads a `prayers`
 * field, so there's no code path that could render it even if present.
 */
export default function PrayerMemberGrid({ members, currentUserId }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Circle today</h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1">
          <span className="text-success">✓</span> Checked in
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true">🛡</span> Shielded
        </span>
        <span className="inline-flex items-center gap-1">○ Pending</span>
      </div>

      <ul className="mt-4 space-y-1">
        {members.map((m) => {
          const isSelf = m.user_id === currentUserId;
          const state = m.checked_in ? "checked" : m.shielded ? "shielded" : "pending";
          return (
            <li
              key={m.user_id}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 ${isSelf ? "bg-raised" : ""}`}
            >
              <Avatar name={m.name} size="sm" />
              <span className="min-w-0 flex-1 truncate text-sm">
                {m.name}
                {isSelf && <span className="ml-1.5 text-xs text-text-muted">(you)</span>}
              </span>
              {state === "checked" && (
                <span className="text-success" aria-label="Checked in">
                  ✓
                </span>
              )}
              {state === "shielded" && (
                <span aria-label="Shielded" title="Covered by a shield">
                  🛡
                </span>
              )}
              {state === "pending" && (
                <span className="text-text-muted" aria-label="Pending">
                  ○
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
