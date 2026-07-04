export default function EmptyState({ icon = "🌙", message, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface px-6 py-12 text-center">
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <p className="text-text-secondary">{message}</p>
      {action}
    </div>
  );
}
