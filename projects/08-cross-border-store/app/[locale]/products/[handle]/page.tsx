import { cache } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { storefront } from "@/lib/storefront";
import { t, type Locale } from "@/lib/i18n";
import { getMarket } from "@/lib/market";
import { formatCurrency } from "@/lib/types";
import type { Product } from "@/lib/types";

export const revalidate = 300;

interface Props { params: { locale: string; handle: string } }

const getProduct = cache(async (handle: string): Promise<Product> => {
  const data = await storefront<{ productByHandle: Product }>(
    `query getProduct($handle: String!) {
      productByHandle(handle: $handle) { id title handle description descriptionHtml
        featuredImage { url altText }
        images(first: 8) { edges { node { url altText } } }
        priceRange { minVariantPrice { amount currencyCode } }
        variants(first: 10) { edges { node {
          id title availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
        } } }
    } }`,
    { handle },
    { revalidate: 300, tags: [`product-${handle}`] }
  );
  return data.productByHandle;
});

export default async function ProductPage({ params: { locale, handle } }: Props) {
  const h = await headers();
  const country = h.get("x-country") ?? "US";
  const market = getMarket(country);
  const product = await getProduct(handle);

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href={`/${locale}`} className="text-sm text-neutral-500 hover:text-black">
            &larr; {t(locale as Locale, "common.back")}
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-neutral-100 rounded-lg overflow-hidden">
            {(product.images.edges[0]?.node ?? product.featuredImage) && (
              <img src={(product.images.edges[0]?.node ?? product.featuredImage)!.url}
                   alt={product.title} className="w-full h-full object-cover" />
            )}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{product.title}</h1>
            <p className="text-2xl font-bold mt-3">
              {formatCurrency(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode, locale as Locale)}
            </p>
            <div className="mt-4 p-3 bg-neutral-100 rounded text-sm">
              {t(locale as Locale, "shipping.estimated", { range: market.shipping.range })}
              {" · "}{market.shipping.cost}
            </div>
            {product.description && (
              <div className="mt-6 text-neutral-600" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
