import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyWebhook } from "@/lib/shopify";
import { deleteSession } from "@/lib/session";

/**
 * Webhook 接收端点
 * POST /api/webhooks
 *
 * 处理来自 Shopify 的 Webhook 事件（产品变更、订单变更、App 卸载等）
 */
export async function POST(req: NextRequest) {
  const topic = req.headers.get("x-shopify-topic");
  const shopDomain = req.headers.get("x-shopify-shop-domain");
  const hmacHeader = req.headers.get("x-shopify-hmac-sha256");

  if (!topic || !hmacHeader) {
    return NextResponse.json(
      { error: "缺少必需的 Webhook 头信息" },
      { status: 400 }
    );
  }

  // 验证 HMAC 签名
  const rawBody = await req.text();
  const isValid = verifyShopifyWebhook(rawBody, hmacHeader);
  if (!isValid) {
    return NextResponse.json(
      { error: "HMAC 验证失败" },
      { status: 403 }
    );
  }

  const payload = JSON.parse(rawBody);

  // 根据 topic 分派处理
  switch (topic) {
    case "PRODUCTS_CREATE": {
      const product = payload as { id: number; title: string };
      console.log(
        `[Webhook] ${shopDomain} 创建了产品: ${product.title} (ID: ${product.id})`
      );
      break;
    }

    case "PRODUCTS_UPDATE": {
      const product = payload as { id: number; title: string };
      console.log(
        `[Webhook] ${shopDomain} 更新了产品: ${product.title} (ID: ${product.id})`
      );
      break;
    }

    case "PRODUCTS_DELETE": {
      const product = payload as { id: number };
      console.log(
        `[Webhook] ${shopDomain} 删除了产品 (ID: ${product.id})`
      );
      break;
    }

    case "ORDERS_CREATE": {
      const order = payload as { id: number; name: string; total_price: string };
      console.log(
        `[Webhook] ${shopDomain} 新订单: ${order.name}，金额: ${order.total_price}`
      );
      break;
    }

    case "APP_UNINSTALLED": {
      // ⚠️ 最重要：商家卸载 App 时必须清理数据
      const shop = shopDomain!;
      deleteSession(shop);
      console.log(
        `[Webhook] ${shop} 已卸载 App，session 已清理`
      );
      break;
    }

    default:
      console.log(
        `[Webhook] ${shopDomain} 收到未处理的事件: ${topic}`
      );
  }

  return NextResponse.json({ success: true });
}
