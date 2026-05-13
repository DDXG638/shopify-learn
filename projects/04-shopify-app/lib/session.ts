import { Session } from "@shopify/shopify-api";

/**
 * 简单的内存 Session 存储（生产环境应改为数据库）
 * 每个店铺只存一个 offline session
 */
const store = new Map<string, Session>();

export function storeSession(session: Session): void {
  store.set(session.shop, session);
}

export function loadSession(shop: string): Session | undefined {
  return store.get(shop);
}

export function deleteSession(shop: string): void {
  store.delete(shop);
}

/** 列出所有已安装店铺 */
export function listShops(): string[] {
  return Array.from(store.keys());
}
