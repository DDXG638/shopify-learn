import crypto from "crypto";
import { getConfig } from "./shopify";

/**
 * 验证 OAuth 回调请求的 HMAC 签名
 * @returns shop 域名，验证失败返回 null
 */
export function verifyOAuthCallback(
  searchParams: URLSearchParams
): { shop: string; host: string; code: string } | null {
  const { apiSecret } = getConfig();
  const hmac = searchParams.get("hmac");
  const shop = searchParams.get("shop");
  const host = searchParams.get("host");
  const code = searchParams.get("code");

  if (!hmac || !shop || !host || !code) {
    console.error("OAuth 回调缺少必需参数");
    return null;
  }

  // 构建待签名字符串（排除 hmac 本身，按 key 排序）
  const params: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    if (key !== "hmac") {
      params[key] = value;
    }
  });

  const message = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const generatedHmac = crypto
    .createHmac("sha256", apiSecret)
    .update(message)
    .digest("hex");

  if (generatedHmac !== hmac) {
    console.error("HMAC 验证失败");
    return null;
  }

  return { shop, host, code };
}

/**
 * 用授权码换取 access token
 */
export async function exchangeCodeForToken(
  shop: string,
  code: string
): Promise<{ accessToken: string; scope: string }> {
  const { apiKey, apiSecret } = getConfig();

  const response = await fetch(
    `https://${shop}/admin/oauth/access_token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: apiKey,
        client_secret: apiSecret,
        code,
      }),
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`换取 token 失败: ${response.status} ${body}`);
  }

  return response.json();
}

/**
 * 生成 OAuth 开始的 URL
 */
export function buildAuthUrl(shop: string): string {
  const { apiKey, appUrl, scopes } = getConfig();

  const redirectUri = `${appUrl}/auth/callback`;
  const state = crypto.randomBytes(16).toString("hex");

  const params = new URLSearchParams({
    client_id: apiKey,
    scope: scopes.join(","),
    redirect_uri: redirectUri,
    state,
  });

  return `https://${shop}/admin/oauth/authorize?${params.toString()}`;
}
