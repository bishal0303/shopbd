"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice } from "@/lib/format";

const STATUS_STYLES = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/orders");
      return;
    }
    if (user.role === "admin") {
      router.replace("/admin/orders");
      return;
    }
    fetch("/api/orders?limit=50")
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setOrders(json.data.orders);
      })
      .catch((err) => setError(err.message || "Failed to load orders"))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  if (authLoading || loading) {
    return <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading your orders...</p>;
  }
  if (error)   return <p className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center text-sm text-red-700">{error}</p>;
  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">No orders yet</h1>
        <p className="mt-2 text-sm text-gray-500">Your next great find is just around the corner.</p>
        <Link href="/" className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Your account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950">My orders</h1>
        <p className="mt-1 text-sm text-gray-500">Review your purchases and follow each delivery.</p>
      </div>
      {orders.map((order) => (
        <div key={order._id} className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <p className="font-semibold text-gray-950">Order #{order._id.slice(-8)}</p>
              <p className="mt-1 text-xs text-gray-500">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${STATUS_STYLES[order.status] || "bg-gray-100"}`}
            >
              {order.status}
            </span>
          </div>
          <ul className="divide-y divide-gray-100 py-2 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between gap-4 py-3">
                <span className="text-gray-600">{item.name} <span className="text-gray-400">&times; {item.quantity}</span></span>
                <span className="shrink-0 font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-gray-100 pt-4 font-bold text-gray-950">
            <span>Total <span className="font-normal text-gray-500">({order.paymentMethod})</span></span>
            <span>{formatPrice(order.total)}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={`/track-order/${order._id}`}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50"
            >
              Track order
            </Link>
            {order.status === "delivered" && (
              <Link
                href={`/invoice/${order._id}`}
                className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                View invoice
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
