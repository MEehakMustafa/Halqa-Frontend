/**
 * Prayer vocabulary and circle-shape helpers.
 *
 * The prayer a single-prayer circle observes is a VARIABLE, never a literal.
 * Today the backend's only single-prayer mode is `fajr_only`, so the value
 * happens to be Fajr — but `fajr_only` is being generalised to "any one
 * prayer", and when it is, `circlePrayers` is the single place that changes.
 * Nothing downstream should ever name a prayer directly.
 */

export const ALL_FIVE = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const PRAYER_LABELS = {
  fajr: "Fajar",
  dhuhr: "Zuhar",
  asr: "Asar",
  maghrib: "Maghrib",
  isha: "Isha",
};

// mirrors the backend's PRAYERS_NEEDED — all_five credits the day at 4-of-5,
// not a literal 5-of-5
export const PRAYERS_NEEDED = { fajr_only: 1, all_five: 4 };

/** Which prayers a circle observes, given its mode. Mirrors the backend's
 *  prayers_for_mode(). */
export function circlePrayers(prayerMode) {
  return prayerMode === "all_five" ? ALL_FIVE : ["fajr"];
}

export function isSinglePrayerMode(prayerMode) {
  return Boolean(prayerMode) && prayerMode !== "all_five";
}

export function prayerLabel(prayer) {
  return PRAYER_LABELS[prayer] ?? prayer;
}

/**
 * When this prayer's check-in window shuts, on the member's own clock.
 * Mirrors the backend: Fajr closes at 09:00, everything else at local
 * midnight (so a same-day check-in for those can never be late).
 */
export function windowCloseLabel(prayer) {
  return prayer === "fajr" ? "09:00" : "midnight";
}

/**
 * Has the circle's whole day shut for this member?
 *
 * Mirrors the backend's last_closed_day(): a single-prayer circle closes when
 * that prayer's window does (09:00 for Fajr), while an all-five circle closes
 * at local midnight — which means an all-five day is never closed *while you
 * are looking at it*, because midnight is also when it stops being today. So
 * this is structurally false for all_five, and the closed state surfaces only
 * in single-prayer circles. Both modes still ask the same question here, so
 * the answer can't drift apart later.
 */
export function dayWindowClosed(prayerMode, timezone) {
  if (prayerMode === "all_five") return false;
  return windowClosed(circlePrayers(prayerMode)[0], timezone);
}

/**
 * Has this member already earned today, in this circle?
 *
 * `checked_in` on a PrayerDayMemberState is computed server-side as
 * len(done & required) >= needed — already "earned the day", not "checked in
 * at least one prayer" — for both fajr_only and all_five. So this is a
 * one-line lookup, not a re-derivation of PRAYERS_NEEDED client-side.
 */
export function memberEarnedToday(dayState, userId) {
  const m = dayState.members.find((x) => x.user_id === userId);
  return Boolean(m?.checked_in || m?.shielded);
}

/**
 * Does this circle still have something to ask of this member right now?
 *
 * False once they've earned the day (or a shield covers it), and false once
 * the window has shut — a closed window is nothing to act on, whatever the
 * outcome. Used to rank Home's compact rows: a circle still waiting on you
 * belongs above one you've already settled or can no longer affect today.
 */
export function circleNeedsYou(halaqa, dayState, userId, timezone) {
  if (memberEarnedToday(dayState, userId)) return false;
  return !dayWindowClosed(halaqa.prayer_mode, timezone);
}

/** First prayer in `prayers` order that isn't done and isn't closed, or null
 *  if none remain — the one thing a compact row can still offer to mark. */
export function nextActionablePrayer(prayers, done, closed) {
  return prayers.find((p) => !done.has(p) && !closed.has(p)) ?? null;
}

/** Mirrors the backend's FAJR_CLOSE = 09:00, evaluated on the member's clock. */
export function windowClosed(prayer, timezone) {
  if (prayer !== "fajr") return false; // other prayers close at local midnight
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h * 60 + m >= 9 * 60;
  } catch {
    return false;
  }
}

/** "Amna", "Amna and Zara", "Amna, Zara and Hafsa" */
export function formatNames(names) {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The line above the check-in button. It names people rather than counting
 * them — that is the product thesis, so this function must never degrade to
 * "2 of 4 checked in".
 *
 * Returns { lead, rest }: `lead` is emphasised, `rest` is not.
 */
export function rosterLine({ prayedNames, waitingNames, meDone, windowClosed = false }) {
  const others = formatNames(prayedNames);
  const waiting = formatNames(waitingNames);
  const waitingVerb = waitingNames.length === 1 ? "hasn't" : "haven't";

  // Once the window has shut, every "yet" in here is false — it implies a
  // chance that no longer exists, the same reason the roster stops saying
  // "Waiting". Who prayed is still worth naming; who didn't is stated as the
  // window closing, not as a verdict on them.
  if (windowClosed) {
    if (prayedNames.length === 0) {
      return { lead: "The window has closed.", rest: "No one marked today." };
    }
    const areIs = prayedNames.length === 1 ? "is" : "are";
    if (meDone && waitingNames.length === 0) {
      return { lead: "Everyone is up.", rest: "The circle held today." };
    }
    return {
      lead: meDone ? "You're up." : `${others} ${areIs} up.`,
      rest: "The window has closed for today.",
    };
  }

  if (meDone) {
    if (waitingNames.length === 0) {
      return { lead: "Everyone is up.", rest: "The circle has held today." };
    }
    const away =
      waitingNames.length === 1 ? "one away" : `${waitingNames.length} away`;
    return {
      lead: "You're up.",
      rest: `Only ${waiting} left — the circle is ${away} from holding today.`,
    };
  }

  if (prayedNames.length === 0) {
    return {
      lead: "No one has marked yet.",
      rest: "You could be the first today.",
    };
  }

  const areIs = prayedNames.length === 1 ? "is" : "are";
  if (waitingNames.length === 0) {
    return {
      lead: `${others} ${areIs} up.`,
      rest: "You're the last one — the circle is one away from holding today.",
    };
  }
  return {
    lead: `${others} ${areIs} up.`,
    rest: `${waiting} ${waitingVerb} marked yet — and neither have you.`,
  };
}
