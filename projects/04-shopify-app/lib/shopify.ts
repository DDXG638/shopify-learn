import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";
import "@shopify/shopify-api/adapters/node";

/** 获取 Shopify API 配置 */
export function getConfig() {
  const apiKey = process.env.SHOPIFY_API_KEY;
  const apiSecret = process.env.SHOPIFY_API_SECRET;
  const appUrl = process.env.SHOPIFY_APP_URL;
  const scopes = process.env.SCOPES?.split(",") ?? [];

  if (!apiKey || !apiSecret) {
    throw new Error("SHOPIFY_API_KEY 和 SHOPIFY_API_SECRET 必须设置");
  }

  return { apiKey, apiSecret, appUrl, scopes };
}

/** 创建 Shopify API 客户端实例 */
export function createShopifyClient() {
  const { apiKey, apiSecret, scopes } = getConfig();

  return shopifyApi({
    apiKey,
    apiSecretKey: apiSecret,
    scopes,
    hostName: process.env.SHOPIFY_APP_URL?.replace(/^https?:\/\//, "") ?? "",
    apiVersion: ApiVersion.April25,
    isEmbeddedApp: true,
  });
}

/** 从 Session 创建 REST 客户端 */
export function createRestClient(session: Session) {
  const shopify = createShopifyClient();
  return new shopify.clients.Rest({ session });
}

/** 从 Session 创建 GraphQL 客户端 */
export function createGraphQLClient(session: Session) {
  const shopify = createShopifyClient();
  return new shopify.clients.Graphql({ session });
}

/** 验证 Webhook HMAC */
export function verifyShopifyWebhook(rawBody: string, hmacHeader: string): boolean {
  const { apiSecret } = getConfig();
  const crypto = require("crypto");
  const computed = crypto
    .createHmac("sha256", apiSecret)
    .update(rawBody, "utf8")
    .digest("base64");

  try {
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hmacHeader));
  } catch {
    return false;
  }
}
