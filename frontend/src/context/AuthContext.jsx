import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("lifelink_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("lifelink_token"));
  const [lang, setLang] = useState(() => localStorage.getItem("lifelink_lang") || "en");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("lifelink_dark") === "true");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("lifelink_dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("lifelink_lang", lang);
  }, [lang]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("lifelink_token", data.token);
    localStorage.setItem("lifelink_user", JSON.stringify(data.user));
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("lifelink_token", data.token);
    localStorage.setItem("lifelink_user", JSON.stringify(data.user));
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("lifelink_token");
    localStorage.removeItem("lifelink_user");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, lang, setLang, darkMode, setDarkMode }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
