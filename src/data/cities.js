// City -> coordinates for the prayer-time picker.
//
// Coordinates are city centroids, which is plenty: prayer times shift by well
// under a minute across a city, so there is no reason to ask anyone for a
// precise position. Each entry also carries its IANA timezone, because picking
// a city without updating the clock would render that city's times on the
// wrong one.
//
// Lahore is listed first and pre-selected in the picker, since most users are
// there — but it is ONLY a UI default. The backend never falls back to a city:
// no coordinates means no prayer times (see core/prayer_times.py).

export const PAKISTAN_CITIES = [
  { name: "Lahore", country: "Pakistan", lat: 31.5204, lon: 74.3587, tz: "Asia/Karachi" },
  { name: "Karachi", country: "Pakistan", lat: 24.8607, lon: 67.0011, tz: "Asia/Karachi" },
  { name: "Islamabad", country: "Pakistan", lat: 33.6844, lon: 73.0479, tz: "Asia/Karachi" },
  { name: "Rawalpindi", country: "Pakistan", lat: 33.5651, lon: 73.0169, tz: "Asia/Karachi" },
  { name: "Faisalabad", country: "Pakistan", lat: 31.4504, lon: 73.135, tz: "Asia/Karachi" },
  { name: "Multan", country: "Pakistan", lat: 30.1575, lon: 71.5249, tz: "Asia/Karachi" },
  { name: "Peshawar", country: "Pakistan", lat: 34.0151, lon: 71.5249, tz: "Asia/Karachi" },
  { name: "Quetta", country: "Pakistan", lat: 30.1798, lon: 66.975, tz: "Asia/Karachi" },
  { name: "Hyderabad", country: "Pakistan", lat: 25.396, lon: 68.3578, tz: "Asia/Karachi" },
  { name: "Gujranwala", country: "Pakistan", lat: 32.1877, lon: 74.1945, tz: "Asia/Karachi" },
  { name: "Sialkot", country: "Pakistan", lat: 32.4945, lon: 74.5229, tz: "Asia/Karachi" },
  { name: "Bahawalpur", country: "Pakistan", lat: 29.3956, lon: 71.6836, tz: "Asia/Karachi" },
  { name: "Sargodha", country: "Pakistan", lat: 32.0836, lon: 72.6711, tz: "Asia/Karachi" },
  { name: "Sukkur", country: "Pakistan", lat: 27.7052, lon: 68.8574, tz: "Asia/Karachi" },
  { name: "Abbottabad", country: "Pakistan", lat: 34.1688, lon: 73.2215, tz: "Asia/Karachi" },
  { name: "Gilgit", country: "Pakistan", lat: 35.9208, lon: 74.3144, tz: "Asia/Karachi" },
  { name: "Muzaffarabad", country: "Pakistan", lat: 34.37, lon: 73.4711, tz: "Asia/Karachi" },
  { name: "Mirpur", country: "Pakistan", lat: 33.1478, lon: 73.7519, tz: "Asia/Karachi" },
];

// Search fallback so the picker is not Pakistan-only — members abroad are a
// minority but must not be stuck.
export const OTHER_CITIES = [
  { name: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, tz: "Europe/London" },
  { name: "Birmingham", country: "United Kingdom", lat: 52.4862, lon: -1.8904, tz: "Europe/London" },
  { name: "Manchester", country: "United Kingdom", lat: 53.4808, lon: -2.2426, tz: "Europe/London" },
  { name: "Bradford", country: "United Kingdom", lat: 53.796, lon: -1.7594, tz: "Europe/London" },
  { name: "Glasgow", country: "United Kingdom", lat: 55.8642, lon: -4.2518, tz: "Europe/London" },
  { name: "Dubai", country: "UAE", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
  { name: "Abu Dhabi", country: "UAE", lat: 24.4539, lon: 54.3773, tz: "Asia/Dubai" },
  { name: "Makkah", country: "Saudi Arabia", lat: 21.4225, lon: 39.8262, tz: "Asia/Riyadh" },
  { name: "Madinah", country: "Saudi Arabia", lat: 24.5247, lon: 39.5692, tz: "Asia/Riyadh" },
  { name: "Jeddah", country: "Saudi Arabia", lat: 21.4858, lon: 39.1925, tz: "Asia/Riyadh" },
  { name: "Riyadh", country: "Saudi Arabia", lat: 24.7136, lon: 46.6753, tz: "Asia/Riyadh" },
  { name: "Doha", country: "Qatar", lat: 25.2854, lon: 51.531, tz: "Asia/Qatar" },
  { name: "Kuwait City", country: "Kuwait", lat: 29.3759, lon: 47.9774, tz: "Asia/Kuwait" },
  { name: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784, tz: "Europe/Istanbul" },
  { name: "Toronto", country: "Canada", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
  { name: "Montreal", country: "Canada", lat: 45.5019, lon: -73.5674, tz: "America/Toronto" },
  { name: "New York", country: "United States", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
  { name: "Chicago", country: "United States", lat: 41.8781, lon: -87.6298, tz: "America/Chicago" },
  { name: "Houston", country: "United States", lat: 29.7604, lon: -95.3698, tz: "America/Chicago" },
  { name: "Los Angeles", country: "United States", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles" },
  { name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" },
  { name: "Melbourne", country: "Australia", lat: -37.8136, lon: 144.9631, tz: "Australia/Melbourne" },
  { name: "Kuala Lumpur", country: "Malaysia", lat: 3.139, lon: 101.6869, tz: "Asia/Kuala_Lumpur" },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore" },
  { name: "Delhi", country: "India", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" },
  { name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
  { name: "Dhaka", country: "Bangladesh", lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka" },
  { name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357, tz: "Africa/Cairo" },
];

export const ALL_CITIES = [...PAKISTAN_CITIES, ...OTHER_CITIES];

export const DEFAULT_CITY = PAKISTAN_CITIES[0]; // Lahore — UI default only

export function cityLabel(city) {
  return `${city.name}, ${city.country}`;
}

export function findCityByLabel(label) {
  return ALL_CITIES.find((c) => cityLabel(c) === label) ?? null;
}

export function searchCities(query) {
  const q = query.trim().toLowerCase();
  if (!q) return PAKISTAN_CITIES;
  return ALL_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
  );
}
