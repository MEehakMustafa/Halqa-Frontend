import { NavLink } from "react-router-dom";
import Logo from "../common/Logo";
import { useAuthStore } from "../../store/authStore";

const NAV = [
  { to: "/home", label: "Home" },
  { to: "/halaqas", label: "My Halaqas" },
  { to: "/goals", label: "My Goals" },
  { to: "/profile", label: "Profile" },
];

/** First letter, for the small identity avatar at the foot of the rail. */
function initial(name) {
  return (name?.trim()?.[0] ?? "?").toUpperCase();
}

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
        className={`fixed inset-y-0 left-0 z-40 flex w-[210px] flex-col border-r border-hair bg-ground
          py-5 transition-transform duration-200 md:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-[9px] px-5 pb-6">
          {/* 26px is the smallest size the crescent survives — see Logo */}
          <Logo size={26} crescent className="text-ink" title="Halaqa" />
          <span className="font-serif text-[18px] leading-none">Halaqa</span>
        </div>

        <nav className="flex-1">
          {NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                // The prototype marks the active rail in accent. Accent is
                // reserved for prayed/earned/today, and "which page am I on"
                // is none of those — an accent rail here would dilute the one
                // signal the colour carries. Ink rail + ink text instead.
                `flex min-h-[44px] items-center px-5 text-[13.5px] transition-colors
                ${isActive
                  ? "text-ink shadow-[inset_2px_0_0_theme(colors.ink)]"
                  : "text-mute hover:text-soft"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-3 flex items-center gap-[9px] border-t border-hair px-5 pt-3">
          <span
            className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-raise font-serif text-[11px] text-soft"
            aria-hidden="true"
          >
            {initial(user?.name)}
          </span>
          <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{user?.name}</span>
          <button
            onClick={logout}
            className="flex-none text-[11px] text-mute transition-colors hover:text-soft"
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
