import type { Locale } from "./i18n";

export interface Product {
  id: string; title: string; handle: string; description: string; descriptionHtml: string;
  featuredImage: { url: string; altText: string | null } | null;
  images: { edges: { node: { url: string; altText: string | null } }[] };
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  variants: { edges: { node: ProductVariant }[] };
  options: { id: string; name: string; values: string[] }[];
}

export interface ProductVariant {
  id: string; title: string; availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: { amount: string; currencyCode: string };
  compareAtPrice: { amount: string; currencyCode: string } | null;
  image: { url: string; altText: string | null } | null;
}

const localeMap: Record<Locale, string> = { "en-us": "en-US", "zh-cn": "zh-CN" };

export function formatCurrency(amount: string, currency: string, locale: Locale): string {
  try {
    return new Intl.NumberFormat(localeMap[locale] ?? "en-US", {
      style: "currency", currency,
    }).format(parseFloat(amount));
  } catch {
    return `${currency} ${amount}`;
  }
}
