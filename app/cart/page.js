"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, ready, subtotal, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      router.replace("/admin/products");
    }
  }, [authLoading, user, router]);

  if (!authLoading && user?.role === "admin") {
    return <p className="py-10 text-center text-gray-500">Redirecting to admin...</p>;
  }

  if (!ready) {
    return (
      <div className="flex min-h-[calc(100svh-13rem)] items-center justify-center py-8">
        <p className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[calc(100svh-13rem)] items-center justify-center py-8">
        <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-brand">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.7">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-gray-950">Your cart is empty</h1>
          <p className="mt-2 text-sm text-gray-500">Looks like you haven’t found your next favorite yet.</p>
          <Link href="/" className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-13rem)] w-full max-w-5xl flex-col justify-center space-y-6 py-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Shopping bag</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950">Your cart</h1>
        <p className="mt-1 text-sm text-gray-500">{items.length} {items.length === 1 ? "item" : "items"} ready when you are.</p>
      </div>
      <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
        {items.map((item) => (
          <li key={item.productId} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
            <img src={item.image} alt={item.name} className="h-24 w-24 rounded-xl bg-gray-100 object-cover" />
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link href={`/products/${item.productId}`} className="font-semibold text-gray-900 hover:text-brand">
                  {item.name}
                </Link>
                <p className="mt-1 text-sm text-gray-500">{formatPrice(item.price)} <span className="text-xs">each</span></p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="h-9 w-9 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                  className="h-9 w-9 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <span className="min-w-24 text-right font-semibold text-gray-950">
                  {formatPrice(item.price * item.quantity)}
                </span>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="ml-1 rounded-lg px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="ml-auto flex max-w-md flex-col items-stretch gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
        <p className="flex justify-between text-lg">
          Subtotal: <span className="font-semibold">{formatPrice(subtotal)}</span>
        </p>
        <Link
          href="/checkout"
          className="rounded-xl bg-brand px-5 py-3 text-center font-semibold text-white shadow-sm shadow-green-900/15 hover:bg-brand-dark"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
