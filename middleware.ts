import { clerkMiddleware } from "@clerk/nextjs/server";

// middleware.ts

import { NextResponse } from "next/server";

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();

  const isPublicRoute =
    req.nextUrl.pathname.startsWith("/sign-in") ||
    req.nextUrl.pathname.startsWith("/sign-up");

  if (!userId && !isPublicRoute) {
    const redirectUrl = encodeURIComponent(req.nextUrl.href); // where the user was trying to go
    return NextResponse.redirect(
      `https://amusing-ghost-43.accounts.dev/sign-in?redirect_url=${redirectUrl}`
    );
  }

  return NextResponse.next();
});
// protect ALL routes

export const config = {
  matcher: [
    // Protect everything except static files
    "/((?!_next|.*\\..*).*)",
    "/(api|trpc)(.*)",
  ],
};
