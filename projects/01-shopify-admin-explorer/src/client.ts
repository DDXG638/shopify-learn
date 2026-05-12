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
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  if (!storeDomain || !accessToken) {
    console.error("❌ 请设置环境变量 SHOPIFY_STORE_DOMAIN 和 SHOPIFY_ADMIN_ACCESS_TOKEN");
    console.error("   复制 .env.example 为 .env 并填入你的店铺信息");
    process.exit(1);
  }
  return { storeDomain, accessToken };
}

/** REST API 请求封装 */
async function rest<T>(path: string): Promise<T> {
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
  const response = await restClient.get({ path });
  return response.body as T;
}

// ===== 产品相关 =====

/** 获取产品列表 */
export async function getProducts(limit = 10): Promise<ShopifyProduct[]> {
  const data = await rest<{ products: ShopifyProduct[] }>(
    `/admin/api/2024-01/products.json?limit=${limit}&status=active`
  );
  return data.products;
}

/** 获取单个产品详情（含变体和图片） */
export async function getProduct(id: number): Promise<ShopifyProduct> {
  const data = await rest<{ product: ShopifyProduct }>(
    `/admin/api/2024-01/products/${id}.json`
  );
  return data.product;
}

// ===== 集合相关 =====

/** 获取集合列表 */
export async function getCollections(limit = 10): Promise<ShopifyCollection[]> {
  const data = await rest<{ custom_collections: ShopifyCollection[] }>(
    `/admin/api/2024-01/custom_collections.json?limit=${limit}`
  );
  return data.custom_collections;
}

/** 获取智能集合 */
export async function getSmartCollections(limit = 10): Promise<ShopifyCollection[]> {
  const data = await rest<{ smart_collections: ShopifyCollection[] }>(
    `/admin/api/2024-01/smart_collections.json?limit=${limit}`
  );
  return data.smart_collections;
}

// ===== 订单相关 =====

/** 获取订单列表 */
export async function getOrders(limit = 10): Promise<ShopifyOrder[]> {
  const data = await rest<{ orders: ShopifyOrder[] }>(
    `/admin/api/2024-01/orders.json?limit=${limit}&status=any`
  );
  return data.orders;
}

/** 获取单个订单详情 */
export async function getOrder(id: number): Promise<ShopifyOrder> {
  const data = await rest<{ order: ShopifyOrder }>(
    `/admin/api/2024-01/orders/${id}.json`
  );
  return data.order;
}

// ===== 客户相关 =====

/** 获取客户列表 */
export async function getCustomers(limit = 10): Promise<ShopifyCustomer[]> {
  const data = await rest<{ customers: ShopifyCustomer[] }>(
    `/admin/api/2024-01/customers.json?limit=${limit}`
  );
  return data.customers;
}

// ===== 库存相关 =====

/** 获取指定变体的库存 */
export async function getInventoryLevels(
  inventoryItemIds: number[]
): Promise<ShopifyInventoryLevel[]> {
  const ids = inventoryItemIds.join(",");
  const data = await rest<{ inventory_levels: ShopifyInventoryLevel[] }>(
    `/admin/api/2024-01/inventory_levels.json?inventory_item_ids=${ids}`
  );
  return data.inventory_levels;
}
