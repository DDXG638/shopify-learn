import type {
  ShopifyProduct,
  ShopifyCollection,
  ShopifyOrder,
  ShopifyCustomer,
} from "./types.js";

/** 格式化产品列表 */
export function formatProductList(products: ShopifyProduct[]): string {
  if (!products.length) return "\n暂无产品，请先在后台创建产品。\n";

  let out = "\n📦 产品列表\n";
  out += `${"─".repeat(70)}\n`;
  out += `ID      名称                          状态     变体数\n`;
  out += `${"─".repeat(70)}\n`;
  for (const p of products) {
    const title = p.title.length > 28 ? p.title.slice(0, 27) + "…" : p.title.padEnd(28);
    const status = p.status === "active" ? "上架" : p.status === "draft" ? "草稿" : "归档";
    out += `${String(p.id).padEnd(8)}${title} ${status.padEnd(7)} ${p.variants.length} 个变体\n`;
  }
  out += `${"─".repeat(70)}\n`;
  return out;
}

/** 格式化订单列表 */
export function formatOrderList(orders: ShopifyOrder[]): string {
  if (!orders.length) return "\n暂无订单。\n";

  let out = "\n🧾 订单列表\n";
  out += `${"─".repeat(80)}\n`;
  out += `订单号      日期           金额        支付状态     履约状态\n`;
  out += `${"─".repeat(80)}\n`;
  for (const o of orders) {
    const date = new Date(o.created_at).toLocaleDateString("zh-CN");
    const price = `${o.currency} ${o.total_price}`;
    out += `${o.name.padEnd(12)}${date.padEnd(14)}${price.padEnd(12)}`;
    out += `${o.financial_status.padEnd(12)}${o.fulfillment_status ?? "未履约"}\n`;
  }
  out += `${"─".repeat(80)}\n`;
  return out;
}

/** 格式化客户列表 */
export function formatCustomerList(customers: ShopifyCustomer[]): string {
  if (!customers.length) return "\n暂无客户数据。\n";

  let out = "\n👤 客户列表\n";
  out += `${"─".repeat(70)}\n`;
  out += `ID      姓名              邮箱                      订单数  总消费\n`;
  out += `${"─".repeat(70)}\n`;
  for (const c of customers) {
    const name = `${c.first_name} ${c.last_name}`.trim() || "未填写";
    const namePad = name.length > 16 ? name.slice(0, 15) + "…" : name.padEnd(16);
    const email = c.email?.length > 24 ? c.email.slice(0, 23) + "…" : (c.email || "").padEnd(24);
    out += `${String(c.id).padEnd(8)}${namePad}${email}${String(c.orders_count).padEnd(8)}${c.total_spent}\n`;
  }
  out += `${"─".repeat(70)}\n`;
  return out;
}

/** 格式化集合列表 */
export function formatCollectionList(collections: ShopifyCollection[], label: string): string {
  if (!collections.length) return `\n暂无${label}。\n`;

  let out = `\n📁 ${label}\n`;
  out += `${"─".repeat(50)}\n`;
  for (const c of collections) {
    out += `  [${String(c.id).padEnd(10)}] ${c.title} (${c.products_count} 个产品)\n`;
  }
  out += `${"─".repeat(50)}\n`;
  return out;
}

/** 格式化订单详情 */
export function formatOrderDetail(order: ShopifyOrder): string {
  let out = `\n🧾 订单 #${order.name}\n`;
  out += `${"─".repeat(50)}\n`;
  out += `ID: ${order.id}  |  时间: ${new Date(order.created_at).toLocaleString("zh-CN")}\n`;
  out += `客户: ${order.email}\n`;
  out += `状态: ${order.financial_status} / ${order.fulfillment_status ?? "未履约"}\n`;
  out += `金额: ${order.currency} ${order.total_price}\n\n`;
  out += `商品明细:\n`;
  order.line_items.forEach((item) => {
    out += `  - ${item.title} ×${item.quantity}  ${item.price} (SKU: ${item.sku ?? "-"})\n`;
  });
  return out;
}
