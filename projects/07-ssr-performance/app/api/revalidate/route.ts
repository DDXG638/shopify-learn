import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";

/**
 * On-Demand Revalidation（按需重新验证）
 *
 * 由 Shopify Webhook 或管理后台调用，使已缓存的 ISR 页面立即刷新。
 *
 * POST /api/revalidate
 * Body: { type: "product" | "collection" | "all", handle?: string }
 * Header: x-revalidate-secret: your_secret
 */
export async function POST(req: NextRequest) {
  // 安全校验
  const secret = req.headers.get("x-revalidate-secret");
  if (secret !== process.env.SHOPIFY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, handle } = (await req.json()) as {
      type: string;
      handle?: string;
    };

    switch (type) {
      case "product":
        // 产品变更 → 刷新产品详情页 + 数据层缓存 + 首页精选
        if (handle) {
          revalidatePath(`/products/${handle}`);
          revalidateTag(`product-${handle}`);
        }
        revalidateTag("featured-products");
        break;

      case "collection":
        // 集合变更 → 重新验证集合页
        if (handle) {
          revalidatePath(`/collections/${handle}`);
        }
        break;

      case "all":
        // 全量刷新
        revalidateTag("featured-products");
        revalidatePath("/");
        break;
    }

    return NextResponse.json({
      revalidated: true,
      type,
      handle,
      now: Date.now(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}
