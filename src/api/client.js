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
      window.location.href = "/login?reason=expired";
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

// Human-readable labels for fields that show up in Pydantic validation errors.
const FIELD_LABELS = {
  target_days: "Target days",
};

// A single ge/le violation only carries the bound it broke (e.g. ctx.ge=1),
// not the field's full valid range, so fields with a known two-sided range
// get a canned message instead of a one-sided "must be 1 or more".
const FIELD_RANGE_MESSAGES = {
  target_days: "Target days should be between 1 and 3650",
};

function fieldLabel(loc) {
  const field = loc?.[loc.length - 1];
  if (typeof field !== "string") return "This field";
  return FIELD_LABELS[field] || field.charAt(0).toUpperCase() + field.slice(1).replace(/_/g, " ");
}

/** Turn one FastAPI/Pydantic v2 validation error into plain English. Unknown
 * `type`s (e.g. custom @field_validator ValueErrors) fall back to the
 * backend's own msg, stripped of Pydantic's "Value error, " prefix. */
function friendlyValidationMessage(d) {
  const field = d.loc?.[d.loc.length - 1];
  const label = fieldLabel(d.loc);
  const ctx = d.ctx || {};
  switch (d.type) {
    case "greater_than_equal":
      return FIELD_RANGE_MESSAGES[field] || `${label} must be ${ctx.ge} or more`;
    case "less_than_equal":
      return FIELD_RANGE_MESSAGES[field] || `${label} must be ${ctx.le} or less`;
    case "greater_than":
      return FIELD_RANGE_MESSAGES[field] || `${label} must be more than ${ctx.gt}`;
    case "less_than":
      return FIELD_RANGE_MESSAGES[field] || `${label} must be less than ${ctx.lt}`;
    case "string_too_short":
      return `${label} must be at least ${ctx.min_length} character${ctx.min_length === 1 ? "" : "s"} long`;
    case "string_too_long":
      return `${label} must be ${ctx.max_length} characters or fewer`;
    case "missing":
      return `${label} is required`;
    default:
      return d.msg?.replace(/^Value error, /, "");
  }
}

/** Turn any API error into a message a human can read. */
export function apiErrorMessage(err) {
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map(friendlyValidationMessage).join(". ");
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
