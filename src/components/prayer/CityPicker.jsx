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
      <label htmlFor="city-search" className="fieldlabel">
        City
      </label>
      <input
        id="city-search"
        type="search"
        className="field"
        placeholder="Search a city…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={disabled}
      />

      {results.length === 0 ? (
        <p className="px-1 py-3 text-[12.5px] text-mute">
          No city matches “{query}”. Try the nearest large city — prayer times
          barely change across a few kilometres.
        </p>
      ) : (
        <ul className="max-h-56 overflow-y-auto rounded-sharp border border-hair">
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
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[13px] transition-colors disabled:opacity-60 ${
                    isSelected ? "bg-raise font-semibold text-ink" : "text-soft hover:bg-raise"
                  }`}
                >
                  <span className="min-w-0 truncate">
                    {city.name}
                    <span className="ml-2 text-[11px] text-mute">{city.country}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
