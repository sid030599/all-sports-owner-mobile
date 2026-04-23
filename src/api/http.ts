import { API_BASE_URL } from "../config/env";
import * as tokenStorage from "../auth/tokenStorage";
import { refreshSession } from "./auth";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestOptions extends RequestInit {
  method?: HttpMethod;
  /** JSON body; sets Content-Type automatically (takes precedence over `body`) */
  json?: unknown;
  /** Skip Authorization header */
  skipAuth?: boolean;
}

/**
 * Authenticated JSON request with a single 401 → refresh → retry cycle.
 * Extend with logging, timeouts, or request IDs as you harden for production.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { json, skipAuth, headers, method, ...rest } = options;
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

  const buildHeaders = async (access: string | null): Promise<HeadersInit> => {
    const h = new Headers(headers);
    if (json !== undefined) {
      h.set("Content-Type", "application/json");
    }
    if (!skipAuth && access) {
      h.set("Authorization", `Bearer ${access}`);
    }
    return h;
  };

  let access = skipAuth ? null : await tokenStorage.getAccessToken();

  const exec = async (): Promise<Response> =>
    fetch(url, {
      ...rest,
      method: method ?? "GET",
      headers: await buildHeaders(access),
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });

  let response = await exec();

  if (response.status === 401 && !skipAuth) {
    const refresh = await tokenStorage.getRefreshToken();
    if (!refresh) {
      await tokenStorage.clearTokens();
      throw new Error("Authentication expired. Please sign in again.");
    }
    try {
      const tokens = await refreshSession(refresh);
      await tokenStorage.setTokens(tokens.access, tokens.refresh);
      access = tokens.access;
      response = await exec();
    } catch {
      await tokenStorage.clearTokens();
      throw new Error("Authentication expired. Please sign in again.");
    }
  }

  const text = await response.text();
  const data = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}
