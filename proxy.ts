import { clerkMiddleware } from "@clerk/nextjs/server";

import { apiError } from "@/lib/api-response";
import { isPublicRoute, SIGN_IN_ROUTE, SIGN_UP_ROUTE } from "@/lib/auth-routes";

const API_ROUTE_PREFIX = "/api/";

export default clerkMiddleware(
  async (auth, req) => {
    const { pathname } = req.nextUrl;

    if (isPublicRoute(pathname)) {
      return;
    }

    if (pathname.startsWith(API_ROUTE_PREFIX)) {
      const { userId } = await auth();

      if (!userId) {
        return apiError(401, "Unauthorized.");
      }

      return;
    }

    await auth.protect();
  },
  { signInUrl: SIGN_IN_ROUTE, signUpUrl: SIGN_UP_ROUTE }
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
