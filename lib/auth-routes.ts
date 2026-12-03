const FALLBACK_SIGN_IN_ROUTE = "/sign-in";
const FALLBACK_SIGN_UP_ROUTE = "/sign-up";

function toPathname(value: string | undefined, fallback: string): string {
  if (!value) {
    return fallback;
  }

  try {
    const pathname = new URL(value, "http://localhost").pathname;
    return pathname === "/" ? fallback : pathname.replace(/\/+$/, "");
  } catch {
    return fallback;
  }
}

export const SIGN_IN_ROUTE = toPathname(
  process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL,
  FALLBACK_SIGN_IN_ROUTE
);

export const SIGN_UP_ROUTE = toPathname(
  process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL,
  FALLBACK_SIGN_UP_ROUTE
);

const PUBLIC_ROUTES = [SIGN_IN_ROUTE, SIGN_UP_ROUTE];

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}
