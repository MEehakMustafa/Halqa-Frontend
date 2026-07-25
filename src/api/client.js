import axios from "axios";

const ACCESS_KEY = "halqa_token";
const REFRESH_KEY = "halqa_refresh_token";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export function saveTokens({ access_token, refresh_token }) {
  localStorage.setItem(ACCESS_KEY, access_token);
  if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Single-flight refresh: concurrent 401s all await the same request,
// so the (rotating) refresh token is only spent once.
let refreshPromise = null;

function refreshTokens() {
  if (!refreshPromise) {
    const refresh_token = getRefreshToken();
    refreshPromise = (
      refresh_token
        ? // bare axios so a 401 here can't re-enter this interceptor
          axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, { refresh_token })
        : Promise.reject(new Error("No refresh token"))
    )
      .then(({ data }) => {
        saveTokens(data);
        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

client.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isAuthRoute = ["/login", "/register"].includes(window.location.pathname);
    if (err.response?.status !== 401 || isAuthRoute || !original || original._retried) {
      return Promise.reject(err);
    }
    original._retried = true; // each request is retried at most once

    try {
      const token = await refreshTokens();
      original.headers.Authorization = `Bearer ${token}`;
      return client(original);
    } catch {
      // refresh token is expired/revoked too -> back to login
      clearTokens();
      window.location.href = "/login";
      return Promise.reject(err);
    }
  }
);

// structured {code, message} error details (prayer check-ins, gendered join)
const ERROR_CODE_MESSAGES = {
  WINDOW_CLOSED: "That prayer's check-in window has closed.",
  FUTURE_DATE: "That day hasn't arrived yet.",
  GENDER_REQUIRED: "Set your gender in your profile to join this circle.",
  GENDER_MISMATCH: "This circle isn't open to your gender.",
};

/** Turn any API error into a message a human can read. */
export function apiErrorMessage(err) {
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg?.replace(/^Value error, /, "")).join(". ");
  }
  // structured detail: { code, message } — the backend's message is already
  // context-specific (e.g. GENDER_REQUIRED reads differently for a join vs.
  // a create); ERROR_CODE_MESSAGES is only a fallback for codes it omits.
  if (detail && typeof detail === "object" && detail.code) {
    return detail.message || ERROR_CODE_MESSAGES[detail.code] || "Something went wrong. Please try again.";
  }
  if (err.code === "ERR_NETWORK") return "Can't reach the server. Please try again.";
  return "Something went wrong. Please try again.";
}

export default client;
