import axios from "axios";

// Shared API client. In dev the Vite proxy forwards to the backend; in production the app is served by the backend itself.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: { "Content-Type": "application/json" },
});

export const apiUrl = (path) => `${api.defaults.baseURL}${path}`;
export default api;
