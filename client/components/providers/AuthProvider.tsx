"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, onUnauthorized, setActiveOrg } from "@/lib/api";
import type { Me } from "@/lib/types";

type AuthState = {
  me: Me | null;
  loading: boolean;
  can: (permission: string) => boolean;
  refresh: () => Promise<Me | null>;
  setSession: (me: Me) => void;
  logout: () => Promise<void>;
  switchOrg: (slug: string) => Promise<Me | null>;
};

const AuthContext = createContext<AuthState | null>(null);

async function loadMe(): Promise<Me | null> {
  try {
    return await api<Me>("/api/v1/auth/me/");
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      // Stored organisation is no longer valid for this user: fall back to the default one.
      setActiveOrg(null);
      try {
        return await api<Me>("/api/v1/auth/me/");
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await loadMe();
    setMe(data);
    setLoading(false);
    return data;
  }, []);

  useEffect(() => {
    let alive = true;
    loadMe().then((data) => {
      if (!alive) return;
      setMe(data);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    onUnauthorized(() => setMe(null));
    return () => onUnauthorized(null);
  }, []);

  const setSession = useCallback((data: Me) => {
    setActiveOrg(data.organisation.slug);
    setMe(data);
    setLoading(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/api/v1/auth/logout/", { method: "POST", retry: false });
    } finally {
      setActiveOrg(null);
      setMe(null);
    }
  }, []);

  const switchOrg = useCallback(
    async (slug: string) => {
      setActiveOrg(slug);
      return refresh();
    },
    [refresh]
  );

  const value = useMemo<AuthState>(
    () => ({
      me,
      loading,
      can: (permission: string) => !!me?.permissions.includes(permission),
      refresh,
      setSession,
      logout,
      switchOrg,
    }),
    [me, loading, refresh, setSession, logout, switchOrg]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
