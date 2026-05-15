import { headers } from "next/headers";
import Link from "next/link";
import { storefront } from "@/lib/storefront";
import { t, type Locale } from "@/lib/i18n";
import { getMarket, supportedCurrencies } from "@/lib/market";
import { ProductCard } from "@/components/ProductCard";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { CurrencySwitcher } from "@/components/CurrencySwitcher";
import type { Product } from "@/lib/types";

export const revalidate = 600;

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const h = await headers();
  const country = h.get("x-country") ?? "US";
  const market = getMarket(country);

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
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={`/${locale}`} className="text-xl font-bold tracking-tight">
            Cross-Border Store
          </Link>
          <nav className="flex items-center gap-4">
            <Link href={`/${locale}/search`} className="text-sm hover:text-black/70">
              {t(locale as Locale, "common.search")}
            </Link>
            <Link href={`/${locale}/cart`} className="text-sm font-medium">
              {t(locale as Locale, "common.cart")}
            </Link>
            <span className="text-xs text-neutral-400">|</span>
            <LocaleSwitcher current={locale as Locale} />
            <CurrencySwitcher current={market.currency} />
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* 市场提示 */}
        <div className="mb-8 p-3 bg-neutral-100 rounded-lg text-sm flex justify-between">
          <span>
            Shipping to <strong>{country}</strong> · {market.shipping.range}
          </span>
          <span className="text-neutral-500">
            {t(locale as Locale, "shipping.estimated", { range: market.shipping.range })}
          </span>
        </div>

        <h1 className="text-2xl font-bold mb-8">{t(locale as Locale, "common.home")}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale as Locale} />
          ))}
        </div>
      </main>
    </div>
  );
}
