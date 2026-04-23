import { jwtDecode } from "jwt-decode";

interface AccessTokenPayload {
  user_id?: number;
}

export function getUserIdFromAccessToken(accessToken: string): number {
  const payload = jwtDecode<AccessTokenPayload>(accessToken);
  if (typeof payload.user_id !== "number") {
    throw new Error("Invalid token: missing user_id");
  }
  return payload.user_id;
}
