import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/cart-utils";

interface Props {
  product: Pick<Product, "id" | "title" | "handle" | "featuredImage" | "priceRange">;
}

export function ProductCard({ product }: Props) {
  const price = product.priceRange.minVariantPrice;

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="aspect-[3/4] bg-neutral-100 rounded-lg overflow-hidden">
        {product.featuredImage ? (
          <img
            src={product.featuredImage.url}
            alt={product.featuredImage.altText ?? product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400">
            No Image
          </div>
        )}
      </div>
      <div className="mt-2">
        <h3 className="text-sm font-medium line-clamp-2">{product.title}</h3>
        <p className="text-sm font-semibold mt-1">
          {formatPrice(price.amount, price.currencyCode)}
        </p>
      </div>
    </Link>
  );
}
