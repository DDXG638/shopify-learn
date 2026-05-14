import { NextRequest, NextResponse } from "next/server";
import { addToCart } from "@/lib/queries";

export async function POST(req: NextRequest) {
  const { cartId, variantId, quantity } = await req.json();
  if (!cartId || !variantId) {
    return NextResponse.json({ error: "缺少 cartId 或 variantId" }, { status: 400 });
  }

  const cart = await addToCart(cartId, variantId, quantity ?? 1);
  return NextResponse.json({ cartId: cart.id, count: cart.totalQuantity });
}
