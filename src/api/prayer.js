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
