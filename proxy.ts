import { neonAuth } from "@/lib/auth/neon-auth";

// Sends signed-out visitors to the login page. Each page also checks for
// itself, with requireDoctor.
export default neonAuth.middleware({ loginUrl: "/login" });

export const config = {
  // Everything except the files that the login page and link previews need.
  matcher: [
    "/((?!_next/|favicon.ico|icon.svg|apple-icon.png|opengraph-image).*)",
  ],
};
