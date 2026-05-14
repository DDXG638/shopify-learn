import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { searchProducts } from "@/lib/queries";

interface Props {
  searchParams: { q?: string };
}

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.q ?? "";
  const results = query ? await searchProducts(query) : [];

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">&larr; Home</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <form className="flex gap-3 max-w-lg mb-8" method="GET">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search products..."
            className="flex-1 px-4 py-3 border border-neutral-300 rounded-lg
                       text-sm focus:ring-2 focus:ring-black focus:border-black"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-black text-white text-sm font-semibold rounded-lg
                       hover:bg-neutral-800 transition-colors"
          >
            Search
          </button>
        </form>

        {query && (
          <p className="text-sm text-neutral-500 mb-6">
            {results.length} result{results.length !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
          </p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {query && results.length === 0 && (
          <p className="text-center text-neutral-500 py-20">No results found.</p>
        )}
      </main>
    </div>
  );
}
