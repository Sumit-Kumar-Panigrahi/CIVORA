import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/about",
  "/features",
  "/how-it-works",
  "/campus-directory",
  "/contact",
  "/design-system",
  "/login(.*)",
  "/register(.*)",
  "/verify-email(.*)",
  "/forgot-password(.*)",
  "/reset-password(.*)",
  "/accept-invite(.*)",
  "/access-denied",
  "/maintenance-mode",
  "/api/health",
  "/api/public/(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect({
      unauthenticatedUrl: new URL("/login", req.url).toString(),
    });
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
