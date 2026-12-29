import client from "./client";

export async function getPublicHalaqas(page = 1, limit = 20) {
  const { data } = await client.get("/halaqas/", { params: { page, limit } });
  return data;
}

export async function getMyHalaqas(page = 1, limit = 50) {
  const { data } = await client.get("/me/halaqas", { params: { page, limit } });
  return data;
}

export async function getHalaqa(id) {
  const { data } = await client.get(`/halaqas/${id}`);
  return data;
}

export async function createHalaqa({ name, description, is_private, prayer_mode, gender }) {
  const { data } = await client.post("/halaqas/", { name, description, is_private, prayer_mode, gender });
  return data;
}

export async function joinHalaqa(id) {
  const { data } = await client.post(`/halaqas/${id}/join`);
  return data;
}

/** Pending join requests for a private halaqa (creator only). */
export async function getJoinRequests(id) {
  const { data } = await client.get(`/halaqas/${id}/join-requests`);
  return data;
}

export async function approveJoinRequest(halaqaId, requestId) {
  const { data } = await client.post(`/halaqas/${halaqaId}/join-requests/${requestId}/approve`);
  return data;
}

export async function rejectJoinRequest(halaqaId, requestId) {
  const { data } = await client.post(`/halaqas/${halaqaId}/join-requests/${requestId}/reject`);
  return data;
}

export async function leaveHalaqa(id) {
  const { data } = await client.delete(`/halaqas/${id}/leave`);
  return data;
}

export async function getHalaqaPosts(id, page = 1, limit = 20) {
  const { data } = await client.get(`/halaqas/${id}/posts`, { params: { page, limit } });
  return data;
}

export async function createPost(id, content) {
  const { data } = await client.post(`/halaqas/${id}/posts`, { content });
  return data;
}

export async function getHalaqaGoals(id, page = 1, limit = 20) {
  const { data } = await client.get(`/halaqas/${id}/goals`, { params: { page, limit } });
  return data;
}
