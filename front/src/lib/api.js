import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api", // замени на адрес своего бэка
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  console.log("🔑 Отправляем токен:", config.headers.Authorization);

  return config;
});

export async function fetchPosts() {
  const res = await api.get("/posts");
  return res.data;
}

api.getUserById = async (id) => {
  const res = await api.get(`/users/${id}`);
  return res.data;
};

export default api;
