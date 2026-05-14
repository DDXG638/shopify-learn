import { Suspense, cache } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { storefront } from "@/lib/storefront";
import { logSSR } from "@/lib/logger";
import { formatPrice } from "@/lib/types";
import type { Product } from "@/lib/types";
import { ProductDetailSkeleton } from "@/components/Skeletons";

export const revalidate = 300; // ISR: 5 分钟

export async function generateStaticParams() {
  const data = await storefront<{ products: { edges: { node: { handle: string } }[] } }>(
    `query { products(first: 50) { edges { node { handle } } } }`,
    undefined,
    { revalidate: 3600 }
  );
  return data.products.edges.map((e) => ({ handle: e.node.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.handle);
  return {
    title: `${product.title} — SSR Store`,
    description: product.description?.slice(0, 160),
  };
}

interface Props { params: { handle: string } }

const getProduct = cache(async (handle: string): Promise<Product> => {
  const data = await storefront<{ productByHandle: Product }>(
    `query getProduct($handle: String!) {
      productByHandle(handle: $handle) { id title handle description descriptionHtml
        featuredImage { url altText }
        images(first: 8) { edges { node { url altText } } }
        priceRange { minVariantPrice { amount currencyCode } }
        options { id name values }
        variants(first: 100) { edges { node {
          id title availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          image { url altText }
        } } }
    } }`,
    { handle },
    { revalidate: 300, tags: [`product-${handle}`] }
  );
  return data.productByHandle;
});

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(params.handle);
  logSSR("product", { handle: params.handle });
  const variants = product.variants.edges.map((e) => e.node);
  const mainImage = product.images.edges[0]?.node ?? product.featuredImage;

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">&larr; Back</Link>
          <Link href="/cart" className="text-sm font-medium ml-auto">Cart</Link>
        </div>
      </header>

      <Suspense fallback={<ProductDetailSkeleton />}>
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div className="aspect-square bg-neutral-100 rounded-lg overflow-hidden">
              {mainImage && (
                <img src={mainImage.url} alt={mainImage.altText ?? product.title}
                     className="w-full h-full object-cover" />
              )}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">{product.title}</h1>
              <p className="text-2xl font-bold mt-3">
                {formatPrice(product.priceRange.minVariantPrice.amount,
                  product.priceRange.minVariantPrice.currencyCode)}
              </p>
              {product.description && (
                <div className="mt-6 text-neutral-600"
                     dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
              )}
            </div>
          </div>
        </main>
      </Suspense>
    </div>
  );
}
