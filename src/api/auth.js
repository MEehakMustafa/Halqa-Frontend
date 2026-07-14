import client, { getRefreshToken } from "./client";

export async function loginRequest(email, password) {
  // backend /login is an OAuth2 password form: username field carries the email
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", password);
  const { data } = await client.post("/login", form);
  return data; // { access_token, refresh_token, token_type }
}

export async function logoutRequest() {
  // revoke the refresh token server-side; caller clears local state
  const refresh_token = getRefreshToken();
  if (!refresh_token) return;
  await client.post("/auth/logout", { refresh_token });
}

export async function registerRequest({ name, email, password }) {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { data } = await client.post("/register", { name, email, password, timezone });
  return data;
}

export async function getMe() {
  const { data } = await client.get("/me");
  return data;
}

export async function updateMe(fields) {
  const { data } = await client.patch("/me", fields);
  return data;
}
