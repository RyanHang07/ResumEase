import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher(['/', '/api/compile']);
const isApiRoute = createRouteMatcher(['/api/(.*)']);

const SIGNED_OUT_API_MESSAGE =
  "You're signed out, so saved resumes and link checks are off. Sign in again to use them.";

const isNextControlFlowError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'digest' in error &&
  typeof (error as { digest: unknown }).digest === 'string' &&
  (error as { digest: string }).digest.startsWith('NEXT_');

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  try {
    // API callers get a JSON 401 they can show, not a sign-in page or a 503
    if (isApiRoute(req)) {
      const { userId } = await auth();
      if (!userId) {
        return NextResponse.json({ error: SIGNED_OUT_API_MESSAGE }, { status: 401 });
      }
      return;
    }

    await auth.protect();
  } catch (error) {
    // auth.protect() signals "signed out" by throwing Next's redirect/not-found errors.
    // Rethrow those so Clerk redirects to sign-in; only real outages become a 503.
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
