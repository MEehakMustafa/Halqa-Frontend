import client from "./client";

export async function checkInPrayer(halaqaId, prayer) {
  const { data } = await client.post(`/halaqas/${halaqaId}/prayer-checkins`, { prayer });
  return data;
}

export async function getPrayerDayState(halaqaId, date) {
  const { data } = await client.get(`/halaqas/${halaqaId}/prayer-day-state`, {
    params: date ? { date } : {},
  });
  return data;
}

// Computed server-side from the user's own coordinates; returns 400
// {code: "LOCATION_NOT_SET"} when no city has been chosen yet, which callers
// surface as a prompt rather than an error.
export async function getMyPrayerTimes(date) {
  const { data } = await client.get("/me/prayer-times", {
    params: date ? { date } : {},
  });
  return data;
}
