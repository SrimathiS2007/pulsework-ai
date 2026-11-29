import axios from "axios";
import { config } from "./config";

const api = axios.create({
  baseURL: config.API_URL,
  timeout: 8000,
});

api.interceptors.request.use((req) => {
  const token = localStorage.getItem(config.TOKEN_KEY);

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(config.TOKEN_KEY);

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    error.friendly = error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Try again."
        : "Server unreachable. Is the backend running?");

    return Promise.reject(error);
  }
);

export default api;