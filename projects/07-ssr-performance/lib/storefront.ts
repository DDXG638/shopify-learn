/**
 * Shopify Storefront API 客户端（带缓存策略）
 * 支持 ISR revalidate、Tag-based on-demand revalidation、请求去重
 */

function getConfig() {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
  if (!domain || !token) throw new Error("请配置 .env 文件中的 Storefront API 凭据");
  return {
    endpoint: `https://${domain.replace(/\/$/, "")}/api/2024-04/graphql.json`,
    token,
  };
}

export interface StorefrontOptions {
  /** ISR revalidate 间隔（秒），undefined = SSR 无缓存 */
  revalidate?: number;
  /** 缓存标签（用于 on-demand revalidation） */
  tags?: string[];
}

export async function storefront<T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: StorefrontOptions
): Promise<T> {
  const { endpoint, token } = getConfig();
  const start = Date.now();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    next: {
      revalidate: options?.revalidate,
      tags: options?.tags,
    },
  });

  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);

  if (process.env.NODE_ENV === "development") {
    console.log(`[Storefront] ${Date.now() - start}ms`);
  }
  return json.data;
}
