"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthUser } from "@/types";
import {
  findUserByCredentials,
  findUserById,
  type DemoUserRecord,
} from "@/data/demo-users";
import { canAccessRoute } from "@/lib/auth/permissions";

const AUTH_STORAGE_KEY = "yida-auth-v1";
export const AUTH_COOKIE_NAME = "yida-auth-session";

function toAuthUser(record: DemoUserRecord): AuthUser {
  return {
    id: record.id,
    username: record.username,
    name: record.name,
    role: record.role,
    roleLabel: record.roleLabel,
    coachId: record.coachId,
  };
}

function setAuthCookie(userId: string) {
  document.cookie = `${AUTH_COOKIE_NAME}=${userId}; path=/; max-age=604800; SameSite=Lax`;
}

function clearAuthCookie() {
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

interface AuthContextValue {
  user: AuthUser | null;
  ready: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  canAccess: (pathname: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getCookieUserId(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${AUTH_COOKIE_NAME}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      let userId: string | null = null;
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        userId = (JSON.parse(raw) as { id: string }).id;
      } else {
        userId = getCookieUserId();
      }

      if (userId) {
        const record = findUserById(userId);
        if (record) {
          setUser(toAuthUser(record));
          localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({ id: record.id })
          );
          setAuthCookie(record.id);
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          clearAuthCookie();
        }
      } else {
        clearAuthCookie();
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      clearAuthCookie();
    }
    setReady(true);
  }, []);

  const login = useCallback((username: string, password: string) => {
    const record = findUserByCredentials(username, password);
    if (!record) return false;
    const authUser = toAuthUser(record);
    setUser(authUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ id: authUser.id }));
    setAuthCookie(authUser.id);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    clearAuthCookie();
  }, []);

  const canAccess = useCallback(
    (pathname: string) => {
      if (!user) return false;
      return canAccessRoute(user.role, pathname);
    },
    [user]
  );

  const value = useMemo(
    () => ({ user, ready, login, logout, canAccess }),
    [user, ready, login, logout, canAccess]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
