import { createContext, useContext, useEffect, useState } from 'react'
import api from './api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function register(data) {
    try {
      await api.post("/auth/register", data)
    } catch (err) {
      throw err.response?.data?.error || err.message
    }
  }

 async function login(data) {
  try {
    const res = await api.post("/auth/login", data);
    if (res.data.accessToken) {
      localStorage.setItem("accessToken", res.data.accessToken);
      await getMe(); // ✅ вытянуть user из /me
    }
  } catch (err) {
    throw err.response?.data?.error || err.message;
  }
}



  async function logout() {
    try {
      await api.post("/auth/logout")
    } finally {
      localStorage.removeItem("accessToken")
      setUser(null)
    }
  }

  async function getMe() {
  try {
    const res = await api.get("/me");
    console.log("Ответ от /me:", res.data); // <-- это правильно
    setUser(res.data.user); // <-- ДОЛЖНО БЫТЬ ИМЕННО .user
  } catch {
    setUser(null);
  } finally {
    setLoading(false);
  }
}





  useEffect(() => {
    const token = localStorage.getItem("accessToken")
    if (token) getMe()
    else setLoading(false)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
