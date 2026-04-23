import { API_BASE_URL } from "../config/env";
import type { AuthTokens, UserSummary } from "./types";

interface LoginSuccessBody {
  data?: {
    tokens?: AuthTokens;
    user?: { role?: string };
  };
}

function parseLoginTokens(json: unknown): AuthTokens {
  const body = json as LoginSuccessBody;
  const tokens = body.data?.tokens;
  if (!tokens?.access || !tokens?.refresh) {
    throw new Error("Unexpected login response: missing tokens");
  }
  return tokens;
}

interface RefreshBody {
  tokens?: Partial<AuthTokens>;
  data?: { tokens?: Partial<AuthTokens> };
}

function parseRefreshTokens(json: unknown, previousRefresh: string): AuthTokens {
  const body = json as RefreshBody;
  const merged = { ...body.data?.tokens, ...body.tokens };
  const access = merged.access;
  const refresh = merged.refresh ?? previousRefresh;
  if (!access) {
    throw new Error("Unexpected refresh response: missing access token");
  }
  return { access, refresh };
}

export async function loginWithEmailPassword(
  email: string,
  password: string,
): Promise<AuthTokens> {
  const response = await fetch(`${API_BASE_URL}/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const json: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "detail" in json
        ? String((json as { detail: unknown }).detail)
        : "Invalid credentials";
    throw new Error(message);
  }
  return parseLoginTokens(json);
}

export async function refreshSession(refresh: string): Promise<AuthTokens> {
  const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  const json: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("Session expired");
  }
  return parseRefreshTokens(json, refresh);
}

export async function fetchUserDetails(
  userId: number,
  accessToken: string,
): Promise<UserSummary> {
  const response = await fetch(
    `${API_BASE_URL}/auth/users/details/?user_id=${userId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  const json: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("Failed to load profile");
  }
  const data = (json as { data?: UserSummary }).data;
  if (!data?.id) {
    throw new Error("Unexpected user details response");
  }
  return data;
}
