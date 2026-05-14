import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthToken } from "@/lib/auth";
import { getCustomer } from "@/lib/queries";
import { formatPrice } from "@/lib/cart-utils";

export default async function AccountPage() {
  const token = await getAuthToken();
  if (!token) redirect("/auth/login");

  const customer = await getCustomer(token);
  if (!customer) redirect("/auth/login");

  return (
    <div>
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-sm text-neutral-500 hover:text-black">&larr; Home</Link>
          <form action="/api/auth/logout" method="POST">
            <button className="text-sm text-neutral-500 hover:text-red-600 transition-colors">
              Logout
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">
          Hi, {customer.firstName || customer.displayName}
        </h1>

        {/* 基本信息 */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Profile</h2>
          <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-2 text-sm">
            <p><span className="text-neutral-500">Email:</span> {customer.email}</p>
            {customer.phone && (
              <p><span className="text-neutral-500">Phone:</span> {customer.phone}</p>
            )}
            {customer.defaultAddress && (
              <p>
                <span className="text-neutral-500">Address:</span>{" "}
                {customer.defaultAddress.address1}, {customer.defaultAddress.city},{" "}
                {customer.defaultAddress.province} {customer.defaultAddress.zip}
              </p>
            )}
          </div>
        </section>

        {/* 地址簿 */}
        {customer.addresses.edges.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-3">
              Addresses ({customer.addresses.edges.length})
            </h2>
            <div className="space-y-3">
              {customer.addresses.edges.map(({ node: addr }) => (
                <div
                  key={addr.id}
                  className="bg-white border border-neutral-200 rounded-lg p-4 text-sm"
                >
                  <p>{addr.address1}</p>
                  <p>{addr.city}, {addr.province} {addr.zip}</p>
                  <p>{addr.country}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 订单历史 */}
        <section>
          <h2 className="text-lg font-semibold mb-3">
            Orders ({customer.orders.edges.length})
          </h2>
          {customer.orders.edges.length === 0 ? (
            <p className="text-sm text-neutral-500">No orders yet.</p>
          ) : (
            <div className="space-y-2">
              {customer.orders.edges.map(({ node: order }) => (
                <div
                  key={order.orderNumber}
                  className="bg-white border border-neutral-200 rounded-lg p-4
                             flex justify-between items-center text-sm"
                >
                  <div>
                    <p className="font-medium">{order.name}</p>
                    <p className="text-xs text-neutral-500">
                      {new Date(order.processedAt).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {order.fulfillmentStatus === "FULFILLED" ? "Shipped" : order.financialStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
