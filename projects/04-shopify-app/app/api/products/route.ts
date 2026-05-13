import { NextRequest, NextResponse } from "next/server";
import { Session } from "@shopify/shopify-api";
import { loadSession } from "@/lib/session";
import { createRestClient } from "@/lib/shopify";

/**
 * 获取已安装店铺的产品列表
 * GET /api/products?shop=store.myshopify.com&limit=10
 *
 * 演示：用存储的 offline session 通过 REST Admin API 获取产品
 */
export async function GET(req: NextRequest) {
  const shop = req.nextUrl.searchParams.get("shop");
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? "10");

  if (!shop) {
    return NextResponse.json(
      { error: "缺少 shop 参数" },
      { status: 400 }
    );
  }

  // 从 session 存储中加载该店铺的 token
  const session = loadSession(shop);
  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "店铺未安装 App 或 token 已过期" },
      { status: 401 }
    );
  }

  try {
    // 用 Session 创建 REST 客户端
    const restClient = createRestClient(session);

    const response = await restClient.get({
      path: "products",
      query: { limit: String(limit) },
    });

    const body = response.body as {
      products: { id: number; title: string; handle: string; status: string }[];
    };

    return NextResponse.json({
      shop,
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
