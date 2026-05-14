/** 纯工具函数 — 无 next/headers 依赖，可被 Server 和 Client Component 共用 */

/** 格式化价格 */
export function formatPrice(amount: string, currencyCode: string): string {
  const num = parseFloat(amount);
  try {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: currencyCode,
    }).format(num);
  } catch {
    return `${currencyCode} ${amount}`;
  }
}
