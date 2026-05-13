import { NextRequest, NextResponse } from "next/server";
import { Session } from "@shopify/shopify-api";
import { verifyOAuthCallback, exchangeCodeForToken } from "@/lib/auth";
import { storeSession } from "@/lib/session";

/**
 * OAuth 回调处理
 * GET /auth/callback?code=xxx&shop=store.myshopify.com&host=base64&hmac=xxx
 *
 * 商家在 Shopify 授权页面点击「安装」后回调此路由
 */
export async function GET(req: NextRequest) {
  try {
    // 1. 验证 HMAC 签名
    const params = verifyOAuthCallback(req.nextUrl.searchParams);
    if (!params) {
      return NextResponse.json(
        { error: "HMAC 验证失败，请求可能被篡改" },
        { status: 403 }
      );
    }

    const { shop, host, code } = params;

    // 2. 用 authorization code 换取 access token
    const { accessToken, scope } = await exchangeCodeForToken(shop, code);

    // 3. 创建并存储 Session
    const session = new Session({
      id: shop,
      shop,
      state: "installed",
      isOnline: false,
      accessToken,
      scope,
    });

    storeSession(session);

    console.log(`✅ App 已安装到店铺 ${shop}，scope: ${scope}`);

    // 4. 重定向到 App 的嵌入式首页
    const appUrl = process.env.SHOPIFY_APP_URL!;
    const redirectUrl = new URL(appUrl);
    redirectUrl.searchParams.set("shop", shop);
    redirectUrl.searchParams.set("host", host);

    return NextResponse.redirect(redirectUrl.toString());
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("OAuth callback 失败:", message);
    return NextResponse.json(
      { error: `认证失败: ${message}` },
      { status: 500 }
    );
  }
}
