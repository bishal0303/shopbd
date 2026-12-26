"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

function validate(form) {
  if (form.name.trim().length < 2) return "Name is required";
  if (form.phone.trim().length < 6) return "Valid phone is required";
  if (!form.address.trim()) return "Address is required";
  if (!form.city.trim()) return "City is required";
  return "";
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, ready, subtotal, clearCart } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/checkout");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      router.replace("/admin/products");
    }
  }, [authLoading, user, router]);

  // Prefill from profile
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: f.name || user.name || "",
        phone: f.phone || user.phone || "",
        address: f.address || user.address || "",
      }));
    }
  }, [user]);

  if (authLoading || !ready || !user) {
    return <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading checkout...</p>;
  }

  if (user.role !== "customer") {
    return <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Only customers can place orders.</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-500">Add some products before checking out.</p>
        <Link href="/" className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
          Continue shopping
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: form,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      clearCart();
      router.push("/orders");
    } catch (err) {
      setError(err.message || "Failed to place order");
      setSubmitting(false);
    }
  }

  const field = (name, label, type = "text") => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        type={type}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-green-900/5"
        required
      />
    </div>
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Almost there</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950">Checkout</h1>
        <p className="mt-1 text-sm text-gray-500">Add your delivery details and review your order.</p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-7">
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-gray-950">Shipping address</h2>
          <p className="mt-1 text-sm text-gray-500">Where should we deliver your order?</p>
        </div>
        {field("name", "Full name")}
        {field("phone", "Phone", "tel")}
        {field("address", "Address")}
        {field("city", "City")}
        {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button
          disabled={submitting}
          className="w-full rounded-xl bg-brand px-4 py-3.5 font-semibold text-white shadow-sm shadow-green-900/15 hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Placing order..." : "Place order (Cash on Delivery)"}
        </button>
      </form>

      <div className="h-fit space-y-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-950">Order summary</h2>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">{items.length} items</span>
        </div>
        <ul className="divide-y divide-gray-100 text-sm">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between py-2">
              <span>{i.name} &times; {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-gray-100 pt-4 font-bold text-gray-950">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </p>
        <p className="text-xs text-gray-500">Final total is confirmed by the server.</p>
      </div>
      </div>
    </div>
  );
}
