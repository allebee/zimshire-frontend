import { withAuth } from "next-auth/middleware";

const authMiddleware = withAuth({
  pages: {
    signIn: '/login',
  },
});

export function middleware(req: any, ev: any) {
  return (authMiddleware as any)(req, ev);
}

export const config = {
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
};
