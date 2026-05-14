"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductVariant } from "@/lib/types";
import { formatPrice } from "@/lib/cart-utils";

interface Props {
  variants: ProductVariant[];
}

/**
 * 变体选择器 + 加购按钮（客户端组件）
 * 使用 Storefront Cart API 管理购物车，cartId 存在 Cookie 中
 */
export function AddToCartButton({ variants }: Props) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  const currentVariant = variants.find((v) => v.id === selectedId);

  async function handleAddToCart() {
    if (!selectedId) return;
    setLoading(true);

    try {
      // 获取或创建购物车
      let cartId = getCookie("storefront_cart_id");

      if (!cartId) {
        const res = await fetch("/api/cart/create", { method: "POST" });
        const data = await res.json();
        cartId = data.cartId;
      }

      // 添加商品
      const res = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId, variantId: selectedId, quantity: 1 }),
      });

      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
        router.refresh();
      }
    } catch (err) {
      console.error("Add to cart failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 space-y-4">
      {/* 变体选择 */}
      {variants.length > 1 && (
        <div>
          <label className="block text-sm font-medium mb-2">Variant</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full max-w-xs px-3 py-2 border border-neutral-300 rounded-lg
                       text-sm focus:ring-2 focus:ring-black focus:border-black"
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id} disabled={!v.availableForSale}>
                {v.title} — {formatPrice(v.price.amount, v.price.currencyCode)}
                {!v.availableForSale ? " (Sold Out)" : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 价格（当选择特定变体时显示） */}
      {currentVariant && currentVariant.compareAtPrice && (
        <p className="text-sm">
          <span className="text-red-500 font-semibold">
            {formatPrice(currentVariant.price.amount, currentVariant.price.currencyCode)}
          </span>
          {" "}
          <span className="line-through text-neutral-400">
            {formatPrice(
              currentVariant.compareAtPrice.amount,
              currentVariant.compareAtPrice.currencyCode
            )}
          </span>
        </p>
      )}

      {/* 加购按钮 */}
      <button
        onClick={handleAddToCart}
        disabled={loading || !currentVariant?.availableForSale}
        className="w-full max-w-xs px-6 py-3 bg-black text-white font-semibold
                   rounded-lg hover:bg-neutral-800 disabled:opacity-50
                   disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Adding..." : added ? "Added ✓" : currentVariant?.availableForSale === false ? "Sold Out" : "Add to Cart"}
      </button>
    </div>
  );
}

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1];
}
