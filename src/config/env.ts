const trimSlash = (url: string) => url.replace(/\/+$/, "");

/**
 * Same contract as web `NEXT_PUBLIC_API_URL` (Django API root, no trailing slash).
 * Set in `.env` for local dev; use EAS Secrets for production builds.
 */
export const API_BASE_URL = trimSlash(
  process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:8000",
);

export function assertApiUrlConfigured(): void {
  if (!process.env.EXPO_PUBLIC_API_URL && __DEV__) {
    console.warn(
      "[env] EXPO_PUBLIC_API_URL is unset; using http://127.0.0.1:8000. On a physical device, use your machine's LAN IP or a tunnel.",
    );
  }
}
