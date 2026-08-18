import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import MobileTopBar from "./MobileTopBar";

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-ground">
      <MobileTopBar onMenu={() => setMenuOpen(true)} />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {/* pl matches the 210px rail in Sidebar */}
      <main className="pt-14 md:pl-[210px] md:pt-0">
        {/* key on pathname remounts the page -> 150ms fade per route change */}
        <div key={location.pathname} className="animate-route">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
