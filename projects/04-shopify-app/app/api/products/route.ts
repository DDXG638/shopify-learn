import { NextRequest, NextResponse } from "next/server";
import { Session } from "@shopify/shopify-api";
import { loadSession } from "@/lib/session";
import { createRestClient } from "@/lib/shopify";

/**
 * 获取店铺产品列表
 * GET /api/products?shop=store.myshopify.com&limit=10
 *
 * 两种认证方式：
 * 1. 生产模式：通过 OAuth 存储在 Session 中的 token
 * 2. 开发模式：读取 .env 中的 SHOPIFY_ADMIN_ACCESS_TOKEN 直连（无需 OAuth）
 */
export async function GET(req: NextRequest) {
  const shop = req.nextUrl.searchParams.get("shop");
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? "10");

  if (!shop) {
    return NextResponse.json({ error: "缺少 shop 参数" }, { status: 400 });
  }

  try {
    let session: Session;

    // 优先用 OAuth Session，没有则用 .env 中的 dev 凭据
    const stored = loadSession(shop);
    if (stored?.accessToken) {
      session = stored;
    } else if (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN) {
      console.log(`[DEV] 使用 .env 凭据访问店铺 ${shop}`);
      session = new Session({
        id: `dev-${shop}`,
        shop,
        state: "dev",
        isOnline: false,
        accessToken: process.env.SHOPIFY_ADMIN_ACCESS_TOKEN,
      });
    } else {
      return NextResponse.json(
        {
          error: `店铺 "${shop}" 未安装 App，且未配置 .env 开发凭据`,
          hint: "本地开发时在 .env 中设置 SHOPIFY_ADMIN_ACCESS_TOKEN 和 SHOPIFY_STORE_DOMAIN",
        },
        { status: 401 }
      );
    }

    const restClient = createRestClient(session);
    const response = await restClient.get({
      path: "products",
      query: { limit: String(limit) },
    });

    const body = response.body as {
      products: { id: number; title: string; handle: string; status: string }[];
    };

    return NextResponse.json({
      shop: session.shop,
      count: body.products.length,
      products: body.products.map((p) => ({
        id: p.id,
        title: p.title,
        handle: p.handle,
        status: p.status,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `获取产品失败: ${message}` },
      { status: 500 }
    );
  }
}
