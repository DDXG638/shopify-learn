/**
 * Shopify Storefront API 客户端
 *
 * Storefront API 使用 public access token，可以安全地在前端和服务端使用。
 * 与 Admin API（private token）不同，public token 权限只限于已发布的产品数据
 * 和购物车操作。
 */

function getConfig() {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;

  if (!domain || !token) {
    throw new Error(
      "请配置 .env 文件：\n" +
      "  cp .env.example .env\n" +
      "  并填入 NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN 和 NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN\n" +
      "  Storefront API token 在 Shopify Admin → Settings → Develop apps → 你的 App → Storefront API 中获取"
    );
  }

  return {
    endpoint: `https://${domain.replace(/\/$/, "")}/api/2024-04/graphql.json`,
    token,
  };
}

interface StorefrontResponse<T> {
  data: T;
  errors?: { message: string }[];
}

export async function storefront<T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: { revalidate?: number }
): Promise<T> {
  const { endpoint, token } = getConfig();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    next: options?.revalidate !== undefined
      ? { revalidate: options.revalidate }
      : undefined,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Storefront API error: ${res.status}\n${body}`);
  }

  const json: StorefrontResponse<T> = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }
  return json.data;
}
