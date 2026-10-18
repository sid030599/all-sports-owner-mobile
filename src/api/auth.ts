import { API_BASE_URL } from "../config/env";
import type { AuthTokens, UserSummary } from "./types";

export interface LoginResult {
  tokens: AuthTokens;
  userId: number;
}

interface LoginSuccessBody {
  data?: {
    tokens?: AuthTokens;
    user?: { id?: number | string; role?: string };
  };
}

function parseLoginResult(json: unknown): LoginResult {
  const body = json as LoginSuccessBody;
  const tokens = body.data?.tokens;
  if (!tokens?.access || !tokens?.refresh) {
    throw new Error("Unexpected login response: missing tokens");
  }
  const rawId = body.data?.user?.id;
  const userId =
    typeof rawId === "number" && Number.isFinite(rawId)
      ? rawId
      : typeof rawId === "string" && rawId.trim() !== ""
        ? Number.parseInt(rawId, 10)
        : NaN;
  if (!Number.isFinite(userId)) {
    throw new Error("Unexpected login response: missing user id");
  }
  return { tokens, userId };
}

interface RefreshBody {
  access?: string;
  refresh?: string;
  tokens?: Partial<AuthTokens>;
  data?: { tokens?: Partial<AuthTokens> };
}

/**
 * Default SimpleJWT refresh view returns `{ access, refresh }` at the top level.
 * Custom wrappers may nest under `tokens` / `data`.
 */
function parseRefreshTokens(json: unknown, previousRefresh: string): AuthTokens {
  const body = json as RefreshBody;
  const merged = {
    ...body.data?.tokens,
    ...body.tokens,
    ...(body.access ? { access: body.access } : {}),
    ...(body.refresh ? { refresh: body.refresh } : {}),
  };
  const access = merged.access;
  const refresh = merged.refresh ?? previousRefresh;
  if (!access) {
    throw new Error("Unexpected refresh response: missing access token");
  }
  return { access, refresh };
}

function networkErrorMessage(): string {
  return `Cannot reach the API at ${API_BASE_URL}. Check that Django is running (python manage.py runserver 0.0.0.0:8000), your phone is on the same Wi‑Fi, and EXPO_PUBLIC_API_URL matches this Mac's IP (run: ipconfig getifaddr en0). Restart Expo after changing .env.`;
}

export async function loginWithEmailPassword(
  email: string,
  password: string,
): Promise<LoginResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(networkErrorMessage());
  }

  const json: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof json === "object" && json !== null && "detail" in json
        ? String((json as { detail: unknown }).detail)
        : typeof json === "object" && json !== null && "message" in json
          ? String((json as { message: unknown }).message)
          : "Invalid credentials";
    throw new Error(message);
  }
  return parseLoginResult(json);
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
    `${API_BASE_URL}/auth/users/details/?user_id=${encodeURIComponent(String(userId))}`,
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
    const detail =
      typeof json === "object" && json !== null && "detail" in json
        ? String((json as { detail: unknown }).detail)
        : typeof json === "object" && json !== null && "message" in json
          ? String((json as { message: unknown }).message)
          : null;
    throw new Error(detail || "Failed to load profile");
  }
  const data = (json as { data?: UserSummary }).data;
  if (!data?.id) {
    throw new Error("Unexpected user details response");
  }
  return data;
}
