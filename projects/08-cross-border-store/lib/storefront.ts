function getConfig() {
  const d = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const t = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
  if (!d || !t) throw new Error("请配置 Storefront API 凭据");
  return { endpoint: `https://${d.replace(/\/$/, "")}/api/2024-04/graphql.json`, token: t };
}

export async function storefront<T>(query: string, variables?: Record<string, unknown>, opts?: { revalidate?: number; tags?: string[] }): Promise<T> {
  const { endpoint, token } = getConfig();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: opts?.revalidate, tags: opts?.tags },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}
