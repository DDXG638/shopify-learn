import { cookies } from "next/headers";
import { createCart, getCart } from "./queries";
import type { Cart } from "./types";

const CART_COOKIE = "storefront_cart_id";

/** 服务端：从 Cookie 获取或创建购物车 */
export async function getOrCreateCart(): Promise<Cart> {
  const cookieStore = await cookies();
  const cartId = cookieStore.get(CART_COOKIE)?.value;

  if (cartId) {
    const cart = await getCart(cartId);
    if (cart) return cart;
  }

  const newCart = await createCart();
  cookieStore.set(CART_COOKIE, newCart.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    httpOnly: true,
    sameSite: "lax",
  });
  return newCart;
}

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
