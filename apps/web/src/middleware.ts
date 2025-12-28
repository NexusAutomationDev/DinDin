import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rotas que precisam de autenticacao
const protectedRoutes = ["/dashboard", "/transactions", "/summary", "/goals", "/settings"];

// Rotas publicas (auth)
const authRoutes = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Verifica se tem token no cookie
  const token = request.cookies.get("access_token")?.value;
  const isAuthenticated = !!token;

  // Se esta tentando acessar rota protegida sem token, redireciona para login
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Se esta logado e tentando acessar login/register, redireciona para dashboard
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/transactions/:path*",
    "/summary/:path*",
    "/goals/:path*",
    "/settings/:path*",
    "/login",
    "/register",
  ],
};
