import { jwtDecode } from "jwt-decode";

interface AccessTokenPayload {
  user_id?: number | string;
  /** Some JWT setups use `sub` for the user primary key */
  sub?: string;
}

function coerceUserId(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/**
 * Reads user id from the access JWT (used on app relaunch).
 * SimpleJWT may encode `user_id` as a number or string.
 */
export function getUserIdFromAccessToken(accessToken: string): number {
  let payload: AccessTokenPayload;
  try {
    payload = jwtDecode<AccessTokenPayload>(accessToken);
  } catch {
    throw new Error("Invalid access token");
  }

  const fromClaim = coerceUserId(payload.user_id);
  if (fromClaim !== null) {
    return fromClaim;
  }

  const fromSub = payload.sub != null ? coerceUserId(payload.sub) : null;
  if (fromSub !== null) {
    return fromSub;
  }

  throw new Error("Invalid token: missing user_id");
}
