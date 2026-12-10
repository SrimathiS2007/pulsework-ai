import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const api = axios.create({
  baseURL: BASE,
  timeout: 20000,
  withCredentials: true,
});

export const setAccessToken = (t) => {
  if (t) sessionStorage.setItem("pw_token", t);
  else sessionStorage.removeItem("pw_token");
};

api.interceptors.request.use((req) => {
  const token = sessionStorage.getItem("pw_token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const code = error.response?.data?.code;

    if (code === "TOKEN_EXPIRED" && original && !original._retry) {
      original._retry = true;
      if (!refreshing) {
        refreshing = axios
          .post(`${BASE}/auth/refresh`, {}, { withCredentials: true })
          .then((r) => r.data.accessToken)
          .finally(() => {
            refreshing = null;
          });
      }
      try {
        const token = await refreshing;
        setAccessToken(token);
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        setAccessToken("");
        if (window.location.pathname !== "/login") window.location.href = "/login";
      }
    }

    error.friendly =
      error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Try again."
        : "Server unreachable. Is the backend running?");

    return Promise.reject(error);
  }
);

export default api;