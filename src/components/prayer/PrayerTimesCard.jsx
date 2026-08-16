import { useCallback, useEffect, useState } from "react";
import CityPicker from "./CityPicker";
import ErrorMessage from "../common/ErrorMessage";
import LoadingSpinner from "../common/LoadingSpinner";
import { getMyPrayerTimes } from "../../api/prayer";
import { updateMe } from "../../api/auth";
import { apiErrorMessage } from "../../api/client";
import { cityLabel } from "../../data/cities";
import { useAuthStore } from "../../store/authStore";

const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

const PRAYER_LABELS = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

// Mirrors core/prayer_times.CALCULATION_METHODS. KARACHI is the backend
// default (NULL resolves to it) and suits Pakistan, so it is listed first.
const METHOD_LABELS = {
  KARACHI: "Karachi — Univ. of Islamic Sciences (default)",
  MUSLIM_WORLD_LEAGUE: "Muslim World League",
  EGYPTIAN: "Egyptian General Authority of Survey",
  UMM_AL_QURA: "Umm al-Qura, Makkah",
  DUBAI: "Dubai",
  MOON_SIGHTING_COMMITTEE: "Moonsighting Committee",
  NORTH_AMERICA: "ISNA — North America",
  KUWAIT: "Kuwait",
  QATAR: "Qatar",
  SINGAPORE: "Singapore",
  UOIF: "UOIF — France",
};

const MADHAB_LABELS = {
  HANAFI: "Hanafi (default)",
  SHAFI: "Shafi'i, Maliki or Hanbali",
};

function formatTime(iso, timezone) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  });
}

/** Isha can fall after local midnight at high latitudes in summer, so a time
 * on a later date than the one requested is correct, not a glitch — mark it
 * rather than hiding it. */
function isNextDay(iso, timezone, date) {
  const localDate = new Date(iso).toLocaleDateString("en-CA", { timeZone: timezone });
  return localDate !== date;
}

export default function PrayerTimesCard() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [times, setTimes] = useState(null);
  const [needsLocation, setNeedsLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [changingCity, setChangingCity] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyPrayerTimes();
      setTimes(data);
      setNeedsLocation(false);
    } catch (err) {
      if (err.response?.data?.detail?.code === "LOCATION_NOT_SET") {
        // not an error state — the user simply hasn't picked a city yet
        setNeedsLocation(true);
        setTimes(null);
      } else {
        setError(apiErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(fields) {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateMe(fields);
      setUser(updated);
      await load();
      return true;
    } catch (err) {
      setError(apiErrorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleCitySelect(city) {
    // the timezone travels with the city: showing Karachi's clock next to
    // London's prayer times would be worse than either alone
    const ok = await save({
      latitude: city.lat,
      longitude: city.lon,
      city_label: cityLabel(city),
      timezone: city.tz,
    });
    if (ok) setChangingCity(false);
  }

  const currentLabel = times?.city_label ?? user?.city_label ?? null;

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
            Prayer times
          </h2>
          {currentLabel && !changingCity && (
            <p className="mt-1 text-xs text-text-muted">
              {currentLabel} · today
            </p>
          )}
        </div>
        {times && !changingCity && (
          <button
            type="button"
            onClick={() => setChangingCity(true)}
            className="shrink-0 text-xs text-primary transition hover:text-primary-hover"
          >
            Change city
          </button>
        )}
      </div>

      {loading && (
        <div className="mt-4 grid grid-cols-5 gap-2">
          {PRAYERS.map((p) => (
            <div key={p} className="h-14 animate-pulse rounded-lg bg-raised" />
          ))}
        </div>
      )}

      {!loading && needsLocation && !changingCity && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-text-muted">
            Set your city to see prayer times. We don't guess a location —
            times for the wrong city look right but aren't.
          </p>
          <button
            type="button"
            onClick={() => setChangingCity(true)}
            className="min-h-[44px] w-full rounded-xl bg-primary text-sm font-semibold text-background transition hover:bg-primary-hover"
          >
            Choose your city
          </button>
        </div>
      )}

      {changingCity && (
        <div className="mt-4 space-y-3">
          <CityPicker
            selectedLabel={currentLabel}
            onSelect={handleCitySelect}
            disabled={saving}
          />
          <div className="flex items-center gap-3">
            {saving && <LoadingSpinner size="sm" />}
            {!needsLocation && (
              <button
                type="button"
                onClick={() => setChangingCity(false)}
                disabled={saving}
                className="min-h-[44px] flex-1 rounded-xl border border-border text-sm font-medium text-text-secondary transition hover:bg-raised disabled:opacity-60"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && times && !changingCity && (
        <>
          <ul className="mt-4 grid grid-cols-5 gap-2">
            {PRAYERS.map((prayer) => {
              const nextDay = isNextDay(times[prayer], times.timezone, times.date);
              return (
                <li
                  key={prayer}
                  className="rounded-lg border border-border bg-raised px-1 py-2 text-center"
                >
                  <p className="text-[11px] uppercase tracking-wide text-text-muted">
                    {PRAYER_LABELS[prayer]}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold">
                    {formatTime(times[prayer], times.timezone)}
                  </p>
                  {nextDay && (
                    <p className="text-[10px] text-text-muted" title="Falls after midnight">
                      +1
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            className="mt-4 text-xs text-text-muted transition hover:text-text-secondary"
          >
            {advancedOpen ? "Hide" : "Advanced"} calculation settings
          </button>

          {advancedOpen && (
            <div className="mt-3 space-y-4 border-t border-border pt-4">
              <div>
                <label htmlFor="calc-method" className="label">
                  Calculation method
                </label>
                <select
                  id="calc-method"
                  className="input"
                  value={times.calculation_method}
                  disabled={saving}
                  onChange={(e) => save({ calculation_method: e.target.value })}
                >
                  {Object.entries(METHOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-text-muted">
                  Sets the Fajr and Isha twilight angles. The default is standard
                  across Pakistan — most people never need to change this.
                </p>
              </div>

              <div>
                <label htmlFor="madhab" className="label">
                  Asr calculation
                </label>
                <select
                  id="madhab"
                  className="input"
                  value={times.madhab}
                  disabled={saving}
                  onChange={(e) => save({ madhab: e.target.value })}
                >
                  {Object.entries(MADHAB_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-text-muted">
                  Affects Asr only, but by up to an hour. Hanafi is the default
                  and the norm in Pakistan.
                </p>
              </div>

              {saving && <LoadingSpinner size="sm" />}
            </div>
          )}
        </>
      )}

      <ErrorMessage message={error} />
    </section>
  );
}
