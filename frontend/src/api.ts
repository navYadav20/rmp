import axios from "axios";

// This is the base URL of the Node.js backend we built
const API_URL = `${import.meta.env.VITE_API_URL}/api/v1`;

const api = axios.create({
  baseURL: API_URL,
});

export default api;
