const LEVELS = [
  { label: "Too short", color: "bg-error" },
  { label: "Weak", color: "bg-error" },
  { label: "Fair", color: "bg-warning" },
  { label: "Good", color: "bg-accent" },
  { label: "Strong", color: "bg-accent" },
];

function score(password) {
  if (!password) return 0;
  let s = 0;
  if (password.length >= 8) s++;
  if (password.length >= 12) s++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) s++;
  return s;
}

export default function PasswordStrength({ password }) {
  if (!password) return null;
  const s = score(password);
  const { label, color } = LEVELS[s];
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i <= s ? color : "bg-border"}`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-text-muted">{label}</p>
    </div>
  );
}
