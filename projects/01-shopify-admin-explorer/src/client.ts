import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";
import "@shopify/shopify-api/adapters/node";
import type {
  ShopifyProduct,
  ShopifyCollection,
  ShopifyOrder,
  ShopifyCustomer,
  ShopifyInventoryLevel,
} from "./types.js";

function checkEnv() {
  const rawDomain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim();

  if (!rawDomain || !accessToken) {
    console.error("❌ 请设置环境变量 SHOPIFY_STORE_DOMAIN 和 SHOPIFY_ADMIN_ACCESS_TOKEN");
    console.error("   复制 .env.example 为 .env 并填入你的店铺信息\n");
    process.exit(1);
  }

  // 去掉用户可能误加的 https:// 前缀和尾部斜杠
  const storeDomain = rawDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (!storeDomain.endsWith(".myshopify.com")) {
    console.warn(`⚠️  域名 "${storeDomain}" 看起来不是标准的 .myshopify.com 格式`);
    console.warn("   如果是自定义域名，请确认已正确配置\n");
  }

  console.log(`🔗 API 端点: https://${storeDomain}/admin/api/2024-01/`);
  console.log(`🔑 Access Token: ${accessToken.slice(0, 8)}...${accessToken.slice(-4)}\n`);

  return { storeDomain, accessToken };
}

/** REST API 请求封装
 *
 * 注意：@shopify/shopify-api v11 的 REST 客户端会自动添加 admin/api/{version}/ 前缀
 * 和 .json 后缀，因此 path 只需传相对路径（如 "products"），不要传完整 URL。
 * 查询参数通过 query 字段传递，不要拼在 path 中。
 */
async function rest<T>(path: string, query?: Record<string, string | number>): Promise<T> {
  const { storeDomain, accessToken } = checkEnv();

  const shopify = shopifyApi({
    apiVersion: ApiVersion.January25,
    hostName: storeDomain,
    adminApiAccessToken: accessToken,
    isCustomStoreApp: true,
    apiSecretKey: "not-used-for-custom-apps",
    isEmbeddedApp: false,
  });

  const session = new Session({
    id: "offline_app-session",
    shop: storeDomain,
    state: "not_used",
    isOnline: false,
    accessToken,
  });

  const restClient = new shopify.clients.Rest({ session });

  try {
    const response = await restClient.get({ path, query });
    return response.body as T;
  } catch (error) {
    const err = error as Error & { response?: { status?: number; statusText?: string } };
    if (err.message?.includes("401") || err.response?.status === 401) {
      console.error("\n❌ 认证失败 (401 Unauthorized)");
      console.error("   可能的原因：");
      console.error("   1. SHOPIFY_ADMIN_ACCESS_TOKEN 无效或已过期");
      console.error("      → 在 Partner Dashboard → 开发商店 → Settings → Develop apps → 你的 App → API credentials 中重新获取");
      console.error("   2. Token 权限（Scopes）不足");
      console.error("      → 确认已勾选 read_products、read_orders、read_customers、read_inventory");
      console.error("   3. 开发商店域名不匹配");
      console.error("      → Token 与店铺域名是一一绑定的，检查 SHOPIFY_STORE_DOMAIN 是否正确");
      console.error("   4. App 未安装到店铺");
      console.error("      → 在 App 设置页面点击「Install app」完成安装\n");
    }
    throw error;
  }
}

// ===== 产品相关 =====

/** 获取产品列表 */
export async function getProducts(limit = 10): Promise<ShopifyProduct[]> {
  const data = await rest<{ products: ShopifyProduct[] }>("products", {
    limit,
    status: "active",
  });
  return data.products;
}

/** 获取单个产品详情（含变体和图片） */
export async function getProduct(id: number): Promise<ShopifyProduct> {
  const data = await rest<{ product: ShopifyProduct }>(`products/${id}`);
  return data.product;
}

// ===== 集合相关 =====

/** 获取集合列表 */
export async function getCollections(limit = 10): Promise<ShopifyCollection[]> {
  const data = await rest<{ custom_collections: ShopifyCollection[] }>(
    "custom_collections",
    { limit }
  );
  return data.custom_collections;
}

/** 获取智能集合 */
export async function getSmartCollections(limit = 10): Promise<ShopifyCollection[]> {
  const data = await rest<{ smart_collections: ShopifyCollection[] }>(
    "smart_collections",
    { limit }
  );
  return data.smart_collections;
}

// ===== 订单相关 =====

/** 获取订单列表 */
export async function getOrders(limit = 10): Promise<ShopifyOrder[]> {
  const data = await rest<{ orders: ShopifyOrder[] }>("orders", {
    limit,
    status: "any",
  });
  return data.orders;
}

/** 获取单个订单详情 */
export async function getOrder(id: number): Promise<ShopifyOrder> {
  const data = await rest<{ order: ShopifyOrder }>(`orders/${id}`);
  return data.order;
}

// ===== 客户相关 =====

/** 获取客户列表 */
export async function getCustomers(limit = 10): Promise<ShopifyCustomer[]> {
  const data = await rest<{ customers: ShopifyCustomer[] }>("customers", { limit });
  return data.customers;
}

// ===== 库存相关 =====

/** 获取指定变体的库存 */
export async function getInventoryLevels(
  inventoryItemIds: number[]
): Promise<ShopifyInventoryLevel[]> {
  const ids = inventoryItemIds.join(",");
  const data = await rest<{ inventory_levels: ShopifyInventoryLevel[] }>(
    "inventory_levels",
    { inventory_item_ids: ids }
  );
  return data.inventory_levels;
}
