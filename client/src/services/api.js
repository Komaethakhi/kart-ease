import axios from "axios";

export const TOKEN_KEY = "kart-ease-token";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    /* storage blocked, ignore */
  }
  return config;
});

export default api;