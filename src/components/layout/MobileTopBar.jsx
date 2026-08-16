import { useState } from "react";
import Modal from "../common/Modal";

export default function MobileTopBar({ onMenu }) {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
      <button
        onClick={onMenu}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-text-secondary transition hover:bg-raised hover:text-text-primary"
        aria-label="Open menu"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 5h14M3 10h14M3 15h14" />
        </svg>
      </button>
      <span className="text-lg font-bold tracking-tight">Halaqa</span>
      <button
        onClick={() => setNotifOpen(true)}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-text-muted"
        aria-label="Notifications (coming soon)"
        title="Notifications (coming soon)"
      >
        <span aria-hidden="true">🔔</span>
      </button>
      <Modal isOpen={notifOpen} onClose={() => setNotifOpen(false)} title="Notifications">
        <p className="text-sm text-text-secondary">Notifications aren't live yet — check back soon.</p>
      </Modal>
    </header>
  );
}
