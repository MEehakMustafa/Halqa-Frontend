import { useMemo, useState } from "react";
import { cityLabel, searchCities } from "../../data/cities";

/**
 * City list with a search fallback. Deliberately not raw coordinate entry
 * (nobody knows theirs) and not browser geolocation (a permission prompt the
 * user can refuse, leaving no way forward). Pakistani cities are shown by
 * default because that is where nearly everyone is; searching widens to the
 * full list.
 */
export default function CityPicker({ selectedLabel, onSelect, disabled }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchCities(query), [query]);

  return (
    <div className="space-y-2">
      <label htmlFor="city-search" className="label">
        City
      </label>
      <input
        id="city-search"
        type="search"
        className="input"
        placeholder="Search a city…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={disabled}
      />

      {results.length === 0 ? (
        <p className="px-1 py-3 text-sm text-text-muted">
          No city matches “{query}”. Try the nearest large city — prayer times
          barely change across a few kilometres.
        </p>
      ) : (
        <ul className="max-h-56 overflow-y-auto rounded-xl border border-border">
          {results.map((city) => {
            const label = cityLabel(city);
            const isSelected = label === selectedLabel;
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(city)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition disabled:opacity-60 ${
                    isSelected
                      ? "bg-raised font-semibold text-text-primary"
                      : "text-text-secondary hover:bg-raised"
                  }`}
                >
                  <span className="min-w-0 truncate">
                    {city.name}
                    <span className="ml-2 text-xs text-text-muted">{city.country}</span>
                  </span>
                  {isSelected && <span className="shrink-0 text-primary">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
