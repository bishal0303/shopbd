import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import Order from "@/models/Order";
import "@/models/User"; // registers the model for populate
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";

export default async function AdminOrdersPage() {
  await requireAdminPage("/admin/orders");

  let orders = [];
  let loadError = "";
  try {
    await connectDB();
    orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .lean();
  } catch (err) {
    console.error("Admin orders", err);
    loadError = "Failed to load orders";
  }

  if (loadError) return <p className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center text-sm text-red-700">{loadError}</p>;
  if (orders.length === 0) {
    return <p className="rounded-2xl border border-dashed border-gray-300 bg-white py-14 text-center text-sm text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Fulfillment</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-950">Orders <span className="text-base font-medium text-gray-400">({orders.length})</span></h2>
      </div>
      {orders.map((order) => {
        const id = String(order._id);
        const addr = order.shippingAddress;
        return (
          <div key={id} className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
              <div className="text-sm">
                <p className="font-semibold text-gray-950">Order #{id.slice(-8)}</p>
                <p className="mt-1 text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {order.user ? `${order.user.name} (${order.user.email})` : "Deleted user"}
                </p>
              </div>
              <OrderStatusSelect id={id} status={order.status} />
            </div>

            <ul className="divide-y divide-gray-100 py-2 text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between gap-4 py-3">
                  <span className="text-gray-600">
                    {item.name} <span className="text-gray-400">&times; {item.quantity}</span>
                  </span>
                  <span className="shrink-0 font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 text-sm sm:flex-row sm:items-end">
              <p className="max-w-2xl leading-6 text-gray-500">
                {addr.name}, {addr.phone} — {addr.address}, {addr.city}
              </p>
              <p className="font-semibold">
                Total ({order.paymentMethod}): <span className="text-gray-950">{formatPrice(order.total)}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
