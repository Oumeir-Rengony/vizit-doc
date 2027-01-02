import { createNeonAuth } from "@neon/auth/next/server";

// Neon keeps the accounts, passwords and sessions. Only the files in this
// folder and proxy.ts may use it, so that the sign-in service can be changed.
// See "Sign-in is kept apart from the diary" in docs/database-design.md.
export const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});
