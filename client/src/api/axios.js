
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "/api/V1" : import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export default api;