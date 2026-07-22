import { useEffect, useState, useCallback } from "react";
import { api, setToken, clearToken } from "@/api/client";

interface User {
  id: string;
  email: string;
  role: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    const token = sessionStorage.getItem("auth_token");
    if (!token) {
      setUser(null);
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    try {
      const data = await api.get<{ user: User }>("/auth/me");
      setUser(data.user);
      setIsAdmin(data.user.role === "admin");
    } catch {
      // Token invalid/expired
      clearToken();
      setUser(null);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<{ token: string; user: User }>("/auth/login", {
      email,
      password,
    });
    setToken(data.token);
    setUser(data.user);
    setIsAdmin(data.user.role === "admin");
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setIsAdmin(false);
  }, []);

  return { user, isAdmin, loading, login, logout, session: user };
}
