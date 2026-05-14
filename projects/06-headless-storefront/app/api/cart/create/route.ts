import { NextResponse } from "next/server";
import { createCart } from "@/lib/queries";

export async function POST() {
  const cart = await createCart();
  const response = NextResponse.json({ cartId: cart.id, count: cart.totalQuantity });
  response.cookies.set("storefront_cart_id", cart.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    httpOnly: true,
    sameSite: "lax",
  });
  return response;
}
