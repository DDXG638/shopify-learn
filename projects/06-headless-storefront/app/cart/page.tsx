import Link from "next/link";
import { getOrCreateCart } from "@/lib/cart-utils";
import { formatPrice } from "@/lib/utils";

export default async function CartPage() {
  const cart = await getOrCreateCart();

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">&larr; Continue Shopping</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>

        {cart.lines.edges.length === 0 ? (
          <p className="text-neutral-500 text-center py-20">Your cart is empty.</p>
        ) : (
          <div>
            {/* Line Items */}
            <ul className="divide-y divide-neutral-200">
              {cart.lines.edges.map(({ node: line }) => (
                <li key={line.id} className="flex gap-4 py-4">
                  {line.merchandise.image && (
                    <img
                      src={line.merchandise.image.url}
                      alt={line.merchandise.image.altText ?? line.merchandise.title}
                      className="w-20 h-20 rounded object-cover"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${line.merchandise.product.handle}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {line.merchandise.product.title}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {line.merchandise.selectedOptions
                        .map((o) => o.value)
                        .join(" / ")}
                    </p>
                    <p className="text-sm mt-1">
                      {formatPrice(
                        line.cost.totalAmount.amount,
                        line.cost.totalAmount.currencyCode
                      )}
                    </p>
                    <p className="text-xs text-neutral-400">Qty: {line.quantity}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Total */}
            <div className="border-t border-neutral-200 mt-6 pt-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-lg font-bold">
                  {formatPrice(
                    cart.cost.totalAmount.amount,
                    cart.cost.totalAmount.currencyCode
                  )}
                </span>
              </div>
              <p className="text-sm text-neutral-500 mt-2">
                {cart.totalQuantity} item{cart.totalQuantity !== 1 ? "s" : ""}
              </p>
              <a
                href={cart.checkoutUrl}
                className="block w-full text-center mt-4 px-6 py-3 bg-black text-white
                           font-semibold rounded-lg hover:bg-neutral-800 transition-colors"
              >
                Checkout
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
