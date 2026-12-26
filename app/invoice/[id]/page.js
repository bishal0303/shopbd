"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice } from "@/lib/format";

function InvoiceContent() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=/invoice/${params.id}`);
      return;
    }

    fetch(`/api/orders/${params.id}/invoice`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setInvoice(json.data);
      })
      .catch((err) => setError(err.message || "Failed to load invoice"))
      .finally(() => setLoading(false));
  }, [authLoading, user, params.id, router]);

  if (authLoading || loading) {
    return <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Preparing your invoice...</p>;
  }
  if (error) return <p className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center text-sm text-red-700">{error}</p>;
  if (!invoice) return null;

  const { order } = invoice;
  const address = order.shippingAddress;
  const orderDate = new Date(order.createdAt);

  return (
    <div className="invoice-print-area mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/orders" className="text-sm font-semibold text-brand hover:text-brand-dark hover:underline">
          Back to orders
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
        >
          Print / Save PDF
        </button>
      </div>

      <article className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-[0_20px_65px_-42px_rgba(24,37,31,0.5)] sm:p-9 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex justify-between border-b border-gray-200 pb-6">
          <div>
            <p className="text-2xl font-bold tracking-tight text-gray-950">Shop<span className="text-brand">BD</span></p>
            <p className="mt-1 text-sm text-gray-500">Order invoice</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold text-gray-950">{invoice.invoiceNumber}</p>
            <p className="mt-1 text-gray-500">{orderDate.toLocaleDateString()}</p>
            <p className="text-gray-500">
              {orderDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 py-6 text-sm sm:flex-row">
          <div className="space-y-1">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Billed to</p>
            <p className="font-semibold text-gray-950">{address.name}</p>
            <p className="text-gray-600">{address.phone}</p>
            <p className="text-gray-600">{address.address}, {address.city}</p>
          </div>
          <div className="sm:text-right">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Payment</p>
            <p className="font-semibold text-gray-950">{order.paymentMethod}</p>
            <p className="mt-1 text-gray-500">Order #{String(order._id).slice(-8)}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full min-w-135 border-collapse text-left text-sm">
          <thead>
            <tr className="border-y border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-3 py-3">Item</th>
              <th className="px-2 py-3 text-center">Qty</th>
              <th className="px-2 py-3 text-right">Price</th>
              <th className="px-3 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-b border-gray-100">
                <td className="px-3 py-4 font-medium text-gray-900">{item.name}</td>
                <td className="px-2 py-4 text-center text-gray-600">{item.quantity}</td>
                <td className="px-2 py-4 text-right text-gray-600">{formatPrice(item.price)}</td>
                <td className="px-3 py-4 text-right font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div className="ml-auto mt-6 w-full max-w-sm space-y-3 text-sm">
          <p className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-gray-500">Shipping</span>
            <span>{formatPrice(order.shippingFee)}</span>
          </p>
          <p className="flex justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-950">
            <span>Total ({order.paymentMethod})</span>
            <span>{formatPrice(order.total)}</span>
          </p>
        </div>
      </article>
    </div>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-gray-500">Generating invoice...</p>}>
      <InvoiceContent />
    </Suspense>
  );
}
