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

export default api;
