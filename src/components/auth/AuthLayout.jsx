import Logo from "../common/Logo";

/**
 * The signed-out shell: one centred column on ground — no card, no pattern,
 * no shadow.
 *
 * The Arabic wordmark appears here and nowhere else in the app chrome; the
 * logo handoff is explicit that it never enters the favicon or the rail. It
 * is also the one accent that carries no prayer meaning, because it belongs
 * to the mark itself rather than to app state.
 */
export default function AuthLayout({ children, tagline = "Your circle is waiting." }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ground px-4 py-12 text-ink">
      <div className="w-full max-w-[340px] text-center">
        <Logo size={52} crescent className="mx-auto mb-4 text-ink" title="Halaqa" />
        <span className="mb-1.5 block font-arabic text-[30px] leading-none text-accent" dir="rtl">
          حلقة
        </span>
        <div className="font-serif text-[30px] tracking-[0.01em]">Halaqa</div>
        <p className="mb-[30px] mt-2 text-[12.5px] text-mute">{tagline}</p>
        {children}
      </div>
    </div>
  );
}
