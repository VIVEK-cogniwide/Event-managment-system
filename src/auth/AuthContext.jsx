import React, { createContext, useContext, useEffect, useState } from "react";
import apiClient, { refreshAuthSession } from "../api/apiClient";
import {
  AUTH_CHANGED_EVENT,
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  saveAuthSession,
} from "../api/authStorage";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const syncUser = () => {
      setUser(getStoredUser());
      if (getAccessToken()) {
        setSessionError("");
      }
    };
    window.addEventListener(AUTH_CHANGED_EVENT, syncUser);

    const restoreSession = async () => {
      try {
        if (getAccessToken()) {
          const response = await apiClient.get("/auth/me");
          setUser(response.data);
        } else {
          const session = await refreshAuthSession();
          setUser(session.user);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          clearAuthSession();
          setUser(null);
        } else {
          setSessionError("The authentication service is unavailable. Some account actions may not work.");
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncUser);
  }, []);

  const login = async (email, password) => {
    const response = await apiClient.post("/auth/login", { email, password });
    saveAuthSession(response.data);
    setUser(response.data.user);
    setSessionError("");
    return response.data.user;
  };

  const register = async (registration) => {
    const response = await apiClient.post("/auth/register", registration);
    return response.data;
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      clearAuthSession();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, sessionError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
