import Link from "next/link";
import { getFeaturedProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";

export default async function HomePage() {
  const products = await getFeaturedProducts(8);

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Headless Store
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/search" className="text-sm hover:text-black/70">
              Search
            </Link>
            <Link href="/cart" className="text-sm font-medium">
              Cart
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-8">Featured Products</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
    </div>
  );
}
