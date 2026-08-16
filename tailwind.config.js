/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // ---- Halaqa design system (2026 redesign) --------------------------
        // Named tokens extracted from the prototype's custom properties.
        // Components must use these names, never raw hex.
        //
        // THE ACCENT RULE: `accent` means "prayed / earned / today" and
        // nothing else. It is not a link or button colour. For emphasis
        // anywhere else use weight or `ink`, never hue. There is no second
        // accent in this system.
        ground: "#1C2317", // app background
        raise: "#28311F", // panels sitting on ground
        hair: "#333D28", // hairline dividers and card borders
        edge: "#2E3822", // control outlines, unfilled pips
        ink: "#FFF8EC", // primary text
        soft: "#BDC3AA", // secondary text
        mute: "#7F8871", // tertiary text, labels, disabled
        accent: "#97B37E", // prayed / earned / today — nothing else
        "accent-ink": "#1C2317", // text on an accent fill
        dim: "#5A6350", // logo: a member who hasn't checked in yet
        well: "#12160E", // recessed inputs and selects, darker than ground
        lapse: "#4A3A34", // goal tracker: a day that went unkept

        // ---- legacy tokens (pre-redesign screens) --------------------------
        // Still referenced by Halaqas, Goals, Profile and shared components
        // that this pass does not touch. Remove once every screen is migrated.
        background: "#0D0F12",
        surface: "#161920",
        raised: "#1E2330",
        border: "#2A2F3E",
        primary: { DEFAULT: "#6C8EFF", hover: "#8AA4FF" },
        "text-primary": "#F0F2F8",
        "text-secondary": "#8B92A8",
        "text-muted": "#555D72",
        error: "#FF6B6B",
        success: "#4ECBA3",
        warning: "#FFB547",
      },
      fontFamily: {
        // Spectral is the wordmark face specified in the logo handoff; it
        // carries headings, personal names and circle names.
        serif: ["Spectral", "Georgia", "'Times New Roman'", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        // times and numeric values only
        mono: ["'JetBrains Mono'", "ui-monospace", "'SF Mono'", "Menlo", "monospace"],
        // the Arabic wordmark on the signed-out screen, nowhere else
        arabic: ["'Noto Naskh Arabic'", "serif"],
      },
      borderRadius: {
        // Sharp corners: the system tops out at 4px. Anything rounder than
        // `sharp` is off-system (circular avatars excepted).
        none: "0",
        sm: "2px",
        DEFAULT: "3px",
        sharp: "4px",
      },
      letterSpacing: {
        label: "0.16em", // section labels
        tag: "0.08em", // small uppercase tags
      },
    },
  },
  plugins: [],
};
