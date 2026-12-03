"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { googleLogout } from "@react-oauth/google";
import { AUTH_EXPIRED_EVENT, TOKEN_KEY } from "./api";

interface AuthState {
  token: string | null;
  ready: boolean;
  login: (idToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function isExpired(jwt: string): boolean {
  try {
    const payload = JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    googleLogout();
    setToken(null);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored && !isExpired(stored)) setToken(stored);
    else localStorage.removeItem(TOKEN_KEY);
    setReady(true);

    const onExpired = () => logout();
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [logout]);

  const login = useCallback((idToken: string) => {
    localStorage.setItem(TOKEN_KEY, idToken);
    setToken(idToken);
  }, []);

  const value = useMemo(() => ({ token, ready, login, logout }), [token, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
