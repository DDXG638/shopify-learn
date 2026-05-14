import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js Middleware — 每个请求到达页面之前执行
 *
 * 功能：
 * 1. 地区检测 + 语言适配
 * 2. 账户页面认证保护
 * 3. 通用安全头
 * 4. 请求耗时日志
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const start = Date.now();

  // ---- 1. 地区检测 ----
  const country = req.headers.get("x-vercel-ip-country") ?? "XX";
  const acceptedLang = req.headers.get("accept-language") ?? "en";

  // ---- 2. 认证保护 ----
  if (pathname.startsWith("/account")) {
    const token = req.cookies.get("storefront_token");
    if (!token?.value) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
  }

  // ---- 3. 安全头 ----
  const response = NextResponse.next();
  response.headers.set("x-country", country);
  response.headers.set("x-locale", acceptedLang.slice(0, 2));
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (process.env.NODE_ENV === "development") {
    response.headers.set("x-middleware-timing", `${Date.now() - start}ms`);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico|.*\\.svg).*)"],
};
