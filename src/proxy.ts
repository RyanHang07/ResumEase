import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isNextControlFlowError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'digest' in error &&
  typeof (error as { digest: unknown }).digest === 'string' &&
  (error as { digest: string }).digest.startsWith('NEXT_');

const isPublicRoute = createRouteMatcher(['/', '/api/compile']);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  try {
    await auth.protect();
  } catch (error) {
    // auth.protect() signals "signed out" by throwing Next's redirect/not-found errors.
    // Rethrow those so Clerk answers 401/redirect; only real outages become a 503.
    if (isNextControlFlowError(error)) throw error;
    console.error('Clerk authentication failed:', error);
    return NextResponse.json(
      { error: 'Authentication is currently unavailable' },
      { status: 503 }
    );
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
