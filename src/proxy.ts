import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET!,
    secureCookie: process.env.NODE_ENV === 'production',
  });
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith('/admin');
  const isStudentRoute = pathname.startsWith('/student');
  const isTeacherRoute = pathname.startsWith('/teacher');
  const isAuthPage = pathname === '/login';

  // 1. If not logged in, block access to protected routes
  if (!token) {
    if (isAuthPage) return NextResponse.next();
    if (isAdminRoute || isStudentRoute || isTeacherRoute) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    return NextResponse.next();
  }

  // 2. If logged in, redirect away from login page based on role
  if (token && isAuthPage) {
    const role = token.role as string;
    if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    if (role === 'TEACHER') return NextResponse.redirect(new URL('/teacher/dashboard', req.url));
    return NextResponse.redirect(new URL('/student/dashboard', req.url));
  }

  // 3. Block unauthorized access based on role
  if (isAdminRoute && token.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (isTeacherRoute && token.role !== 'TEACHER') {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (isStudentRoute && token.role !== 'STUDENT') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};