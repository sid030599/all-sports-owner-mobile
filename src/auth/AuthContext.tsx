import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as tokenStorage from "./tokenStorage";
import { getUserIdFromAccessToken } from "./jwt";
import {
  fetchUserDetails,
  loginWithEmailPassword,
  refreshSession,
} from "../api/auth";
import type { UserSummary } from "../api/types";

interface AuthState {
  user: UserSummary | null;
  isReady: boolean;
}

interface AuthContextValue extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadUserFromTokens(
  access: string,
  refresh: string,
): Promise<UserSummary> {
  try {
    const userId = getUserIdFromAccessToken(access);
    return await fetchUserDetails(userId, access);
  } catch {
    const next = await refreshSession(refresh);
    await tokenStorage.setTokens(next.access, next.refresh);
    const userId = getUserIdFromAccessToken(next.access);
    return await fetchUserDetails(userId, next.access);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const access = await tokenStorage.getAccessToken();
        const refresh = await tokenStorage.getRefreshToken();
        if (!access || !refresh) {
          return;
        }
        const profile = await loadUserFromTokens(access, refresh);
        if (!cancelled) {
          setUser(profile);
        }
      } catch {
        await tokenStorage.clearTokens();
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const tokens = await loginWithEmailPassword(email, password);
    await tokenStorage.setTokens(tokens.access, tokens.refresh);
    const userId = getUserIdFromAccessToken(tokens.access);
    const profile = await fetchUserDetails(userId, tokens.access);
    setUser(profile);
  }, []);

  const signOut = useCallback(async () => {
    await tokenStorage.clearTokens();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      signIn,
      signOut,
    }),
    [user, isReady, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
