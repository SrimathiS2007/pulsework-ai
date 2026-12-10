export const config = {
  TOKEN_KEY: "pulseworks-token",
  API_URL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || "http://localhost:5001",
};