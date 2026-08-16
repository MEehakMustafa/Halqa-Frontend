import client from "./client";

export async function getMyGoals(page = 1, limit = 20) {
  const { data } = await client.get("/goals/me", { params: { page, limit } });
  return data;
}

export async function createGoal(payload) {
  const { data } = await client.post("/goals/", payload);
  return data;
}

export async function updateGoal(id, payload) {
  const { data } = await client.patch(`/goals/${id}`, payload);
  return data;
}

export async function deleteGoal(id) {
  const { data } = await client.delete(`/goals/${id}`);
  return data;
}

export async function getGoalStreak(id) {
  const { data } = await client.get(`/goals/${id}/streak`);
  return data;
}

export async function getGoalStats(id) {
  const { data } = await client.get(`/goals/${id}/stats`);
  return data;
}

// dates come back as the owner's own local calendar days, already YYYY-MM-DD
export async function getGoalCheckins(id, page = 1, limit = 100) {
  const { data } = await client.get(`/goals/${id}/checkins`, { params: { page, limit } });
  return data;
}

export async function checkInGoal(id, note) {
  const { data } = await client.post(`/goals/${id}/checkin`, note ? { note } : {});
  return data;
}
