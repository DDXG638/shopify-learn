import { Metadata } from "next";
import Link from "next/link";
import { getProduct, getAllProductHandles } from "@/lib/queries";
import { formatPrice } from "@/lib/cart-utils";
import { AddToCartButton } from "@/components/AddToCartButton";

export const revalidate = 300;

// ISR: 预生成所有产品页面
export async function generateStaticParams() {
  const handles = await getAllProductHandles();
  return handles.map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.handle);
  return {
    title: `${product.title} — Headless Store`,
    description: product.description.slice(0, 160),
  };
}

interface Props {
  params: { handle: string };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(params.handle);
  const variants = product.variants.edges.map((e) => e.node);
  const images = product.images.edges.map((e) => e.node);

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">
            &larr; Back
          </Link>
          <Link href="/cart" className="text-sm font-medium ml-auto">
            Cart
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* 图片 */}
          <div>
            <div className="aspect-square bg-neutral-100 rounded-lg overflow-hidden">
              {images[0] ? (
                <img
                  src={images[0].url}
                  alt={images[0].altText ?? product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400">
                  No Image
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img.url}
                    alt={img.altText ?? ""}
                    className="w-16 h-16 rounded object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            )}
          </div>

          {/* 产品信息 */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{product.title}</h1>
            <p className="text-2xl font-bold mt-3">
              {formatPrice(
                product.priceRange.minVariantPrice.amount,
                product.priceRange.minVariantPrice.currencyCode
              )}
            </p>

            {product.description && (
              <div
                className="mt-6 prose prose-sm max-w-none text-neutral-600"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            )}

            {/* 加购按钮 — 客户端组件 */}
            <AddToCartButton variants={variants} />
          </div>
        </div>
      </main>
    </div>
  );
}
