import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost/swapna/Smart_Electricity_Usage_Manager_AI/backend/api.php",

  withCredentials: true,

  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
