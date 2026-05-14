import { NextRequest, NextResponse } from "next/server";
import { storefront } from "@/lib/storefront";

/**
 * BFF API — 在服务端聚合 Storefront API 调用，添加 Cache-Control 头
 * GET /api/products?handle=xxx
 */
export async function GET(req: NextRequest) {
  const handle = req.nextUrl.searchParams.get("handle");
  if (!handle) return NextResponse.json({ error: "缺少 handle" }, { status: 400 });

  const product = await storefront(
    `query getProduct($handle: String!) {
      productByHandle(handle: $handle) {
        id title handle
        featuredImage { url altText }
        priceRange { minVariantPrice { amount currencyCode } }
        variants(first: 10) { edges { node {
          id title availableForSale price { amount currencyCode }
        } } }
      }
    }`,
    { handle },
    { revalidate: 300 }
  );

  return NextResponse.json(product, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      "CDN-Cache-Control": "public, max-age=300",
    },
  });
}
