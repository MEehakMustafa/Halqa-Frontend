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
    <section className="panel max-w-[560px] px-[18px] pb-4 pt-1.5">
      {loading && (
        <div className="animate-pulse space-y-2 py-3">
          {PRAYERS.map((p) => (
            <div key={p} className="h-6 bg-ground" />
          ))}
        </div>
      )}

      {!loading && needsLocation && !changingCity && (
        <div className="space-y-3 py-3">
          <p className="text-[12.5px] text-mute">
            Set your city to see prayer times. We don't guess a location — times for the
            wrong city look right but aren't.
          </p>
          <button type="button" onClick={() => setChangingCity(true)} className="btn-ghost">
            Choose your city
          </button>
        </div>
      )}

      {changingCity && (
        <div className="space-y-3 py-3">
          <CityPicker selectedLabel={currentLabel} onSelect={handleCitySelect} disabled={saving} />
          <div className="flex items-center gap-3">
            {saving && <LoadingSpinner size="sm" />}
            {!needsLocation && (
              <button
                type="button"
                onClick={() => setChangingCity(false)}
                disabled={saving}
                className="btn-ghost"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && times && !changingCity && (
        <>
          {PRAYERS.map((prayer) => {
            const nextDay = isNextDay(times[prayer], times.timezone, times.date);
            return (
              <div
                key={prayer}
                className="flex items-center justify-between border-b border-hair py-2.5 text-[13.5px] last:border-b-0"
              >
                <span>{PRAYER_LABELS[prayer]}</span>
                <span className="font-mono text-soft">
                  {formatTime(times[prayer], times.timezone)}
                  {nextDay && (
                    <span className="ml-1.5 text-[10px] text-mute" title="Falls after midnight">
                      +1
                    </span>
                  )}
                </span>
              </div>
            );
          })}

          <div className="mt-3 flex items-center justify-between text-[11.5px] text-mute">
            <span>
              {currentLabel} ·{" "}
              <button
                type="button"
                onClick={() => setChangingCity(true)}
                className="text-ink underline underline-offset-2 hover:text-soft"
              >
                Change city
              </button>
            </span>
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              aria-expanded={advancedOpen}
              className="text-ink underline underline-offset-2 hover:text-soft"
            >
              {advancedOpen ? "Hide" : "Advanced"}
            </button>
          </div>

          {advancedOpen && (
            <div className="mt-3.5 space-y-3 border-t border-hair pt-3.5">
              <div>
                <label htmlFor="calc-method" className="fieldlabel">Calculation method</label>
                <select
                  id="calc-method"
                  className="field"
                  value={times.calculation_method}
                  disabled={saving}
                  onChange={(e) => save({ calculation_method: e.target.value })}
                >
                  {Object.entries(METHOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="madhab" className="fieldlabel">Madhab (affects Asr)</label>
                <select
                  id="madhab"
                  className="field"
                  value={times.madhab}
                  disabled={saving}
                  onChange={(e) => save({ madhab: e.target.value })}
                >
                  {Object.entries(MADHAB_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] leading-relaxed text-mute">
                Hanafi puts Asr about an hour later than Shafi. Most of Pakistan follows Hanafi.
              </p>

              {saving && <LoadingSpinner size="sm" />}
            </div>
          )}
        </>
      )}

      <ErrorMessage message={error} />
    </section>
  );
}
