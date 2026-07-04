import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("halqa_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    // expired/invalid token anywhere in the app -> back to login
    const isAuthRoute = ["/login", "/register"].includes(window.location.pathname);
    if (err.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem("halqa_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

/** Turn any API error into a message a human can read. */
export function apiErrorMessage(err) {
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg?.replace(/^Value error, /, "")).join(". ");
  }
  if (err.code === "ERR_NETWORK") return "Can't reach the server. Please try again.";
  return "Something went wrong. Please try again.";
}

export default client;
