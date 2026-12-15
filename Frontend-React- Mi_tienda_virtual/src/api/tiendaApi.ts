import axios from "axios";

const tiendaApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

tiendaApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export { tiendaApi };
