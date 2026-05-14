import Link from "next/link";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Pick<Product, "handle" | "title" | "featuredImage" | "priceRange"> }) {
  const p = product.priceRange.minVariantPrice;
  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="aspect-[3/4] bg-neutral-100 rounded-lg overflow-hidden">
        {product.featuredImage ? (
          <img src={product.featuredImage.url} alt={product.featuredImage.altText ?? product.title}
               className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
               loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400">No Image</div>
        )}
      </div>
      <div className="mt-2">
        <h3 className="text-sm font-medium line-clamp-2">{product.title}</h3>
        <p className="text-sm font-semibold mt-1">{p.currencyCode} {p.amount}</p>
      </div>
    </Link>
  );
}
