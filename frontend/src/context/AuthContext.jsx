import { createContext, useContext, useEffect, useState } from "react";
import { authApi, clearToken, getToken, saveToken } from "../services/api";

// Menyimpan status login di satu tempat agar semua halaman tahu siapa yang sedang login.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Saat aplikasi dibuka, cek apakah token yang tersimpan masih valid.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const data = await authApi.login({ username, password });
    saveToken(data.token);
    setUser(data.user);
  }

  async function register(username, email, password) {
    const data = await authApi.register({ username, email, password });
    saveToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      clearToken();
      setUser(null);
    }
  }

  const value = { user, loading, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider");
  }
  return context;
}
