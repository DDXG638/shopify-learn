export interface ShopifyImage {
  url: string;
  altText: string | null;
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  description: string;
  descriptionHtml: string;
  featuredImage: ShopifyImage | null;
  images: { edges: { node: ShopifyImage }[] };
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  variants: { edges: { node: ProductVariant }[] };
  options: { id: string; name: string; values: string[] }[];
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: { amount: string; currencyCode: string };
  compareAtPrice: { amount: string; currencyCode: string } | null;
  image: ShopifyImage | null;
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { totalAmount: { amount: string; currencyCode: string } };
  lines: { edges: { node: CartLine }[] };
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string; title: string;
    image: ShopifyImage | null;
    price: { amount: string; currencyCode: string };
    product: { handle: string; title: string };
    selectedOptions: { name: string; value: string }[];
  };
  cost: { totalAmount: { amount: string; currencyCode: string } };
}

export function formatPrice(amount: string, currencyCode: string): string {
  try {
    return new Intl.NumberFormat("zh-CN", { style: "currency", currency: currencyCode }).format(parseFloat(amount));
  } catch {
    return `${currencyCode} ${amount}`;
  }
}
