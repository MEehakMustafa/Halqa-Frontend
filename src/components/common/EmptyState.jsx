/**
 * An empty state is an invitation, not a report of absence — the same shape
 * My Goals and Profile already use. Type only: this system has no
 * illustrations and no emoji, so the words carry it.
 *
 * The old `icon` prop is gone rather than ignored, so a stray emoji can't be
 * passed back in without the call site failing to render it.
 */
export default function EmptyState({ message, action }) {
  return (
    <div className="rounded-sharp border border-dashed border-edge px-6 py-[34px] text-center">
      <p className="text-[13px] leading-relaxed text-mute">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
