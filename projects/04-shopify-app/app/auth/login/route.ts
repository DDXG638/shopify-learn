import { NextRequest, NextResponse } from "next/server";
import { buildAuthUrl } from "@/lib/auth";

/**
 * OAuth 登录入口
 * GET /auth/login?shop=your-store.myshopify.com
 *
 * 商家从 Shopify App Store 点击安装时，Shopify 会重定向到此路由
 */
export async function GET(req: NextRequest) {
  const shop = req.nextUrl.searchParams.get("shop");

  if (!shop) {
    return NextResponse.json(
      { error: "缺少 shop 参数" },
      { status: 400 }
    );
  }

  if (!shop.endsWith(".myshopify.com")) {
    return NextResponse.json(
      { error: "shop 参数必须是 myshopify.com 域名" },
      { status: 400 }
    );
  }

  const authUrl = buildAuthUrl(shop);
  return NextResponse.redirect(authUrl);
}
