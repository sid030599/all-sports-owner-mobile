# All Sports — Owner mobile

Separate mobile app for the **owner dashboard**, using the same Django API as `all-sports-frontend` (`EXPO_PUBLIC_API_URL` / `NEXT_PUBLIC_API_URL`).

## Stack

- Expo SDK 54, React Native 0.81
- TypeScript, React Navigation (native stack)
- Secure token storage (`expo-secure-store`)
- Auth aligned with web: `POST /auth/token/`, `POST /auth/token/refresh/`, `GET /auth/users/details/`

## Prerequisites

- Node.js LTS recommended
- [Expo CLI / EAS](https://docs.expo.dev/build/setup/) when you move to device builds
- Xcode (iOS) and Android Studio (Android) for local simulators

## Setup

```bash
cd all-sports-owner-mobile
cp .env.example .env
# Edit .env — on a physical device use your machine's LAN IP or a tunnel, not localhost
npm install
npm run start
```

## Physical device (Expo Go)

Metro must be reachable from your phone. If the QR code shows `exp://192.168.x.x:8081` but Expo Go says **could not connect to the development server**:

1. **iOS Local Network** — Settings → **Expo Go** → turn **Local Network** on (required on iOS 14+).
2. **Same network** — Phone and Mac on the same Wi‑Fi (not guest Wi‑Fi). Turn off VPN on both.
3. **Router isolation** — Many routers block phone↔Mac traffic. Use a tunnel instead:
   ```bash
   npm run start:tunnel
   ```
   Scan the new QR code (URL will look like `exp://….exp.direct` or similar, not `192.168.x.x`).
4. **Hotspot workaround** — Connect the Mac to the iPhone’s Personal Hotspot, then `npm run start:clear`.
5. **API URL** — `.env` `EXPO_PUBLIC_API_URL` must use your Mac’s LAN IP and Django must listen on all interfaces:
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```
   If you use `start:tunnel` for Metro, the API may still need a LAN IP or its own tunnel unless the phone can reach `192.168.x.x:8000`.

## Scripts

| Script        | Purpose                |
| ------------- | ---------------------- |
| `npm run start` | Expo dev server (LAN)  |
| `npm run start:tunnel` | Expo via ngrok (works when LAN is blocked) |
| `npm run ios` / `npm run android` | Open simulator / device |
| `npm run typecheck` | `tsc --noEmit`     |
| `npm run lint`  | ESLint (Expo config)   |

## Production builds (EAS)

1. Create an Expo account and run `npx eas-cli login`.
2. `npx eas-cli init` — links the project and sets `extra.eas.projectId` in `app.config.ts` (or set `EAS_PROJECT_ID` in CI).
3. Register bundle IDs: update `ios.bundleIdentifier` and `android.package` in `app.config.ts` to match App Store Connect / Play Console.
4. Add secret: `eas secret:create --name EXPO_PUBLIC_API_URL --value https://your-api.example.com` (production API URL).
5. Builds:
   - **Internal / QA:** `eas build --profile preview --platform all`
   - **Stores:** `eas build --profile production --platform all` then `eas submit`

Use **HTTPS** for the API in production. Native apps are not subject to browser CORS, but TLS and certificate trust still matter.

## Repository

This folder is intended to be its **own git repository** (not nested inside the web repo):

```bash
cd all-sports-owner-mobile
git init
git add .
git commit -m "Initial owner mobile app"
```

Create an empty repo on GitHub/GitLab, then `git remote add origin …` and push.

## Next steps

- Add owner screens (members, staff, billing) using `src/api/http.ts` for authenticated calls.
- Add error reporting (e.g. Sentry) and analytics before wide release.
- Replace placeholder app icon and splash in `assets/`.
