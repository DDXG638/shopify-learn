import { Suspense } from "react";
import Link from "next/link";
import { storefront } from "@/lib/storefront";
import { logSSR } from "@/lib/logger";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/Skeletons";
import type { Product } from "@/lib/types";

export const revalidate = 600;

/**
 * 首页 — ISR 600s + Suspense Streaming 分块渲染
 *
 * 渲染顺序：
 * 1. 壳（Header + Hero） — 即刻输出（TTFB ~500ms）
 * 2. 精选产品 → Suspense → isLoading 时显示 Skeleton
 */

// 产品数据获取（打 tag 支持 on-demand revalidation）
async function FeaturedProducts() {
  const data = await storefront<{ products: { edges: { node: Product }[] } }>(
    `query getProducts($first: Int!) {
      products(first: $first, sortKey: BEST_SELLING) {
        edges { node { id title handle
          featuredImage { url altText }
          priceRange { minVariantPrice { amount currencyCode } }
        } }
      }
    }`,
    { first: 8 },
    { revalidate: 600, tags: ["featured-products"] }
  );
  const products = data.products.edges.map((e) => e.node);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  logSSR("home", {});

  return (
    <div>
      {/* ---- 壳：即刻渲染 ---- */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">SSR Store</Link>
          <nav className="flex items-center gap-6">
            <Link href="/search" className="text-sm hover:text-black/70">Search</Link>
            <Link href="/auth/login" className="text-sm hover:text-black/70">Login</Link>
            <Link href="/cart" className="text-sm font-medium">Cart</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-8">Featured Products</h1>

        {/* ---- 动态内容：流式渲染 ---- */}
        <Suspense fallback={<ProductCardSkeleton count={8} />}>
          <FeaturedProducts />
        </Suspense>
      </main>
    </div>
  );
}
