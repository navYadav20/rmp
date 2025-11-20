import axios from "axios";

// This is the base URL of the Node.js backend we built
const API_URL = "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_URL,
});

export default api;
