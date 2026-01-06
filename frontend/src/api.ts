import axios from "axios";

// This is the base URL of the Node.js backend we built
const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;
// const API_URL = "http://72.61.224.220:5000/api/v1";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    //  Check local storage for the token
    const token = localStorage.getItem("auth_token");

    //  If token exists, attach it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// handles token expiry / 401 errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      console.warn("Session expired or invalid token. Logging out...");

      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");

      // redirect to login page
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
