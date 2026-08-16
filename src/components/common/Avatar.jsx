const SIZES = {
  sm: "h-[26px] w-[26px] text-[11px]",
  md: "h-[31px] w-[31px] text-[13px]",
  lg: "h-16 w-16 text-[26px]",
  xl: "h-20 w-20 text-[30px]",
};

/**
 * An initial on a raise disc, matching the roster rows and the sidebar.
 *
 * The previous version derived a per-name hue with hsl(), which put dozens of
 * colours outside the palette on screen — the exact thing a token system
 * exists to prevent, and noise next to an accent that is supposed to carry
 * one meaning. One serif initial, one background, no colour identity.
 */
export default function Avatar({ name = "?", size = "md" }) {
  const letter = (name?.trim()?.[0] ?? "?").toUpperCase();
  return (
    <span
      className={`${SIZES[size]} grid flex-none select-none place-items-center rounded-full bg-raise font-serif text-soft`}
      title={name}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}
