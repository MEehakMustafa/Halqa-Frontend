import { NavLink } from "react-router-dom";
import Avatar from "../common/Avatar";
import { useAuthStore } from "../../store/authStore";

const NAV = [
  { to: "/home", icon: "🏠", label: "Home" },
  { to: "/halaqas", icon: "🔵", label: "My Halaqas" },
  { to: "/goals", icon: "🎯", label: "My Goals" },
  { to: "/profile", icon: "👤", label: "Profile" },
];

export default function Sidebar({ open, onClose }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <>
      {/* mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-surface
          transition-transform duration-200 md:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="h-7 w-7 rounded-full border-[3px] border-primary" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">Halaqa</span>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition
                ${isActive
                  ? "bg-raised text-text-primary"
                  : "text-text-secondary hover:bg-raised/60 hover:text-text-primary"}`
              }
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 border-t border-border px-4 py-4">
          <Avatar name={user?.name || "?"} size="sm" />
          <span className="min-w-0 flex-1 truncate text-sm text-text-primary">
            {user?.name}
          </span>
          <button
            onClick={logout}
            className="rounded-lg px-2 py-1 text-xs text-text-muted transition hover:bg-raised hover:text-text-primary"
            title="Log out"
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
