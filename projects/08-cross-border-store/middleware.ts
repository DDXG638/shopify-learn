import { NextRequest, NextResponse } from "next/server";
import { supportedLocales, defaultLocale } from "@/lib/i18n";

function getLocale(req: NextRequest): string {
  // 1. Cookie 中用户手动选择的语言
  const cookie = req.cookies.get("locale")?.value;
  if (cookie && supportedLocales.includes(cookie as never)) return cookie;
  // 2. Accept-Language 头
  const langs = req.headers.get("accept-language") ?? "";
  for (const l of langs.split(",")) {
    const code = l.split(";")[0].trim().toLowerCase();
    const m = supportedLocales.find((s) => s.startsWith(code.slice(0, 2)));
    if (m) return m;
  }
  return defaultLocale;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasLocale = supportedLocales.some((l) => pathname.startsWith(`/${l}/`) || pathname === `/${l}`);

  if (!hasLocale) {
    const locale = getLocale(req);
    req.nextUrl.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(req.nextUrl);
  }

  const country = req.headers.get("x-vercel-ip-country") ?? "US";
  const response = NextResponse.next();
  response.headers.set("x-country", country);
  response.headers.set("x-locale", pathname.split("/")[1]);
  return response;
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|.*\\.svg|.*\\.css).*)"] };
