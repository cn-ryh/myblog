"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { login as apiLogin, register as apiRegister, getMe, updateProfile as apiUpdateProfile } from "@/lib/api/auth";
import type { LoginRequest, RegisterRequest, UpdateProfileRequest, UserProfileResponse } from "@/types";

interface AuthContextType {
  token: string | null;
  user: UserProfileResponse | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  loading: true,
  isAuthenticated: false,
  login: async () => {},
  register: async () => {},
  updateProfile: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  /** Decode JWT payload to check expiry without a library */
  const isTokenExpired = (token: string): boolean => {
    try {
      const payload = token.split(".")[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.exp * 1000 < Date.now();
    } catch {
      return true; // treat unparseable tokens as expired
    }
  };

  useEffect(() => {
    const stored = localStorage.getItem("auth_token");
    if (stored && !isTokenExpired(stored)) {
      setToken(stored);
      getMe()
        .then((res) => {
          if (res.success && res.data) {
            setUser(res.data);
          }
        })
        .catch(() => {
          // Backend may be temporarily down; keep token
        })
        .finally(() => setLoading(false));
    } else {
      if (stored && isTokenExpired(stored)) {
        localStorage.removeItem("auth_token");
      }
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const res = await apiLogin(credentials);
    if (res.success && res.data) {
      const t = res.data.token;
      setToken(t);
      setUser({
        id: res.data.id,
        username: res.data.username,
        displayName: res.data.displayName,
        email: res.data.email,
        avatar: res.data.avatar ?? undefined,
        role: res.data.role,
        emailVerified: true,
        createdAt: "",
        updatedAt: null,
      });
      localStorage.setItem("auth_token", t);
    } else {
      throw new Error(res.error?.message || "Login failed");
    }
  }, []);

  const register = useCallback(async (data: RegisterRequest) => {
    const res = await apiRegister(data);
    if (res.success && res.data) {
      const t = res.data.token;
      setToken(t);
      setUser({
        id: res.data.id,
        username: res.data.username,
        displayName: res.data.displayName,
        email: res.data.email,
        avatar: res.data.avatar ?? undefined,
        role: res.data.role,
        emailVerified: false,
        createdAt: "",
        updatedAt: null,
      });
      localStorage.setItem("auth_token", t);
    } else {
      throw new Error(res.error?.message || "Registration failed");
    }
  }, []);

  const updateProfile = useCallback(async (data: UpdateProfileRequest) => {
    const res = await apiUpdateProfile(data);
    if (res.success && res.data) {
      setUser(res.data);
    } else {
      throw new Error(res.error?.message || "Profile update failed");
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("auth_token");
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, loading, isAuthenticated: !!token && !isTokenExpired(token), login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
