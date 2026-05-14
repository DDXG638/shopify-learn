import Link from "next/link";
import { getCollection } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 600;

interface Props {
  params: { handle: string };
  searchParams: { page?: string };
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection(params.handle);
  const products = collection.products.edges.map((e) => e.node);

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">&larr; Home</Link>
          <Link href="/cart" className="text-sm font-medium ml-auto">Cart</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">{collection.title}</h1>
        {collection.description && (
          <p className="text-neutral-500 mb-8">{collection.description}</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length === 0 && (
          <p className="text-center text-neutral-500 py-20">No products in this collection.</p>
        )}
      </main>
    </div>
  );
}
