import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const userEmail = localStorage.getItem("userEmail");
    const userRole = localStorage.getItem("role");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (userEmail) {
      config.headers["X-User-Email"] = userEmail;
    }
    if (userRole) {
      config.headers["X-User-Role"] = userRole;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Unauthorized access — 401 detected.");
    }
    return Promise.reject(error);
  }
);

export default api;
