import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const TOKEN_COOKIE = "auth_token";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const isLoginPage = pathname === "/login";

  if (!token && !isLoginPage) {
    const url = new URL("/login", request.url);
    // 원래 접근하려던 경로를 from 파라미터로 전달 (홈 제외)
    if (pathname !== "/") {
      url.searchParams.set("from", pathname);
    }
    return NextResponse.redirect(url);
  }

  // 이미 로그인된 상태로 /login 접근 시 홈으로
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  // 정적 파일·Next.js 내부 경로·PDF Worker는 미들웨어 제외
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|pdf\\.worker\\.min\\.mjs).*)",
  ],
};
