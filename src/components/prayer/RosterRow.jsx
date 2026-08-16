/**
 * One member's line in today's roster.
 *
 * Three states, and never a fourth:
 *   Prayed        — accent, because that is what accent means
 *   Waiting       — the window is open and they still have time
 *   Window closed — the window has shut and they didn't mark
 *
 * "Waiting" would be false once nothing is being waited for, and "Missed" is
 * a verdict this app doesn't pass on anyone — so the closed state names the
 * window, not the person, and stays in the same mute tone as Waiting rather
 * than escalating into a warning colour.
 *
 * `labels` lets all-five say "Day earned" / "Not yet" without duplicating the
 * state logic; the closed wording is deliberately not overridable.
 *
 * `detail` is the quiet sub-line ("Not yet"). The prototype also shows the
 * time someone prayed there, which the API does not currently expose for
 * other members — the slot is here so it lights up unchanged if
 * prayer-day-state ever carries checked_at.
 */
const DEFAULT_LABELS = { prayed: "Prayed", waiting: "Waiting", closed: "Window closed" };

export default function RosterRow({
  name,
  prayed,
  shielded,
  detail,
  trailing,
  windowClosed = false,
  labels,
}) {
  const text = { ...DEFAULT_LABELS, ...labels, closed: DEFAULT_LABELS.closed };
  const state = prayed ? text.prayed : windowClosed ? text.closed : text.waiting;
  const letter = (name?.trim()?.[0] ?? "?").toUpperCase();

  return (
    <div className="flex items-center gap-3 border-b border-hair py-3">
      <span
        className="grid h-[31px] w-[31px] flex-none place-items-center rounded-full bg-raise font-serif text-[13px] text-soft"
        aria-hidden="true"
      >
        {letter}
      </span>

      <div className="min-w-0 flex-1">
        <span className="block truncate font-serif text-sm text-ink">{name}</span>
        {(detail || shielded) && (
          <span className="mt-0.5 block text-[11px] text-mute">
            {detail}
            {shielded && (
              <span className="ml-2 rounded-sm border border-edge px-1.5 py-px text-[9px] uppercase tracking-tag text-mute">
                shield used
              </span>
            )}
          </span>
        )}
      </div>

      {/* `trailing` lets the same row shape carry something other than a
          check-in state — the circle list on Profile reuses it, where
          "Prayed / Waiting" would be meaningless. */}
      {trailing !== undefined ? (
        <span className="flex-none text-[11.5px] text-mute">{trailing}</span>
      ) : (
        <span
          className={`flex-none text-[11.5px] tracking-[0.04em] ${
            prayed ? "text-accent" : "text-mute"
          }`}
        >
          {state}
        </span>
      )}
    </div>
  );
}
