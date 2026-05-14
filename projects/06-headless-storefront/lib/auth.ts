import { cookies } from "next/headers";

const AUTH_COOKIE = "storefront_token";

/** 服务端：读取当前登录用户的 access token */
export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE)?.value ?? null;
}

/** 服务端：设置 access token Cookie */
export async function setAuthToken(token: string, maxAge = 60 * 60 * 24 * 7) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, token, {
    path: "/",
    maxAge,
    httpOnly: true,
    sameSite: "lax",
  });
}

/** 服务端：清除 access token Cookie */
export async function clearAuthToken() {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, "", {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
  });
}
