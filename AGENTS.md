# EcoReporte agent instructions

EcoReporte is an Expo/React Native app for local environmental reports and a Supabase community map.

## Project setup

- The app is Expo SDK 58 (`package.json`: `expo ~58.1.3`) with React 19.3, React Native 0.88, strict TypeScript, Expo Router, SQLite, and Supabase.
- This checkout uses npm; `package-lock.json` is present and no Bun lockfile is present.
- Use the `@/*` alias for imports from `src/*` and `@/assets/*` for asset imports.
- Use `npx expo install <package>` for Expo-compatible dependencies; do not replace it with a generic package add command.
- Use the matching SDK documentation before changing an Expo API: `https://docs.expo.dev/versions/v58.0.0/`.
- Prefer existing Expo modules; native directories are not checked in. Configure native behavior in `app.json` and config plugins, not under `android/` or `ios/`.

## Commands

Run these from the repository root:

```bash
npm install
npx expo start
npm run lint
npx tsc --noEmit
npx expo-doctor
npx expo install --fix
```

There is currently no automated test suite or test script. Run lint and strict typecheck after code changes. For dependency changes, also run Expo Doctor and verify the app on at least one native target and web when behavior is cross-platform.

## Architecture

- Expo Router routes belong under `src/app/`. The `(tabs)` directory is the tab navigator and `src/app/_layout.tsx` owns session, SQLite, notification, and auth redirection state.
- Keep reusable UI in `src/components/`, global values in `src/constants/`, hooks in `src/hooks/`, and domain/data logic outside route files.
- Session state is provided by `SesionContext`; screens use `useSesion()` for the authenticated user and auth operations.
- Local persistence uses Expo SQLite through `useSQLiteContext()`. Schema and SQL helpers live in `src/db/`.
- Keep local and cloud responsibilities separate:
  - `src/db/database.ts` owns reports stored locally.
  - `src/db/usuarios.ts` owns local user and session rows.
  - `src/servicios/reportesNube.ts` owns Supabase public-report operations.
  - `src/servicios/supabase.ts` creates and validates the single Supabase client.
- Photos and GPS are native concerns under `src/nativo/`; `storage/perfil.ts` and `storage/sesion.ts` handle persistent app values.

## Navigation and UI

- Use Expo Router APIs (`Link`, `router`, `useLocalSearchParams`, `useFocusEffect`) rather than React Navigation APIs.
- Protected navigation is rooted in `src/app/_layout.tsx`: unauthenticated users belong on `/login` or `/registro`; authenticated users leave auth routes for `/(tabs)`.
- Preserve existing cross-platform patterns: React Native `StyleSheet`, `Pressable`, `Alert`, and `FlatList`; do not introduce a web-only component into shared code.
- Use existing theme values from `src/constants/colores.ts`. Match the existing Spanish naming, labels, alerts, and error copy.
- Handle loading, canceled permissions, unavailable hardware, and network/timeout failures visibly. Do not assume native APIs or network access are available.

## Data and validation

- Keep SQLite writes parameterized. Never concatenate user input into SQL.
- Increment `VERSION_BD` and add an idempotent migration branch in `migrarBaseDeDatos()` for any SQLite schema change.
- Preserve the local schema fields and ownership checks. Mutating report or session rows must verify `usuario_id` or the session token appropriately.
- Public Supabase reports must remain anonymous and contain no name, email, photo URI, or private session data.
- Preserve the cloud constraints: title 5-80 characters, barrio 1-60 characters, coordinates in range, valid category (`basura`, `areas_verdes`, `agua`, `otro`), and `resuelto = false` on insert.
- Keep cloud calls covered by the existing 8-second timeout and user-facing error normalization in `mensajeDeError()`.
- Supabase security belongs in `supabase/esquema.sql` RLS policies and grants. Changes to cloud inserts or reads must update and document the SQL as well as the TypeScript call.

## Auth and secrets

- Use `src/storage/sesion.ts` and Expo SecureStore for the session token; web uses `localStorage` only for the demo fallback.
- Do not log passwords, password hashes, salts, session tokens, or Supabase private values.
- The app uses `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Start configuration from `.env.example`; never commit real environment values.
- Keep password and lockout behavior in `src/db/usuarios.ts` and `src/seguridad/cifrado.ts`. Preserve generic login errors and the existing failed-attempt limits.

## Native features

- Camera and photo storage belong in `src/nativo/camara.ts`. Copy temporary images into the permanent app documents directory and delete the stored file when deleting the owning report.
- Location and reverse geocoding belong in `src/nativo/ubicacion.ts`. Request permissions and surface errors through the existing result unions.
- Notifications belong in `src/nativo/notificaciones.ts`. Configure only in the app lifecycle and preserve foreground behavior.
- Expo Go may not include every native module; after adding native code use a development build or EAS Build rather than assuming Expo Go support.
