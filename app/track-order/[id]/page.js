"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

const STEPS = ["pending", "processing", "shipped", "delivered"];

function TrackOrderContent() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/login?next=/track-order/${params.id}`);
      return;
    }

    fetch(`/api/orders/${params.id}`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setOrder(json.data);
      })
      .catch((err) => setError(err.message || "Failed to load order"))
      .finally(() => setLoading(false));
  }, [authLoading, user, params.id, router]);

  if (authLoading || loading) {
    return <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading order status...</p>;
  }
  if (error) return <p className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center text-sm text-red-700">{error}</p>;
  if (!order) return null;

  const cancelled = order.status === "cancelled";
  const currentStep = STEPS.indexOf(order.status);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Order updates</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950">Track order</h1>
        </div>
        <Link href="/orders" className="text-sm font-semibold text-brand hover:text-brand-dark hover:underline">
          Back to orders
        </Link>
      </div>

      <div className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
          <div>
        <p className="text-sm font-semibold text-gray-950">Order #{String(order._id).slice(-8)}</p>
        <p className="mt-1 text-xs text-gray-500">
          Placed {new Date(order.createdAt).toLocaleString()}
        </p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${cancelled ? "bg-red-50 text-red-700" : order.status === "delivered" ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"}`}>
            {order.status}
          </span>
        </div>

        {cancelled ? (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-5 text-sm font-medium text-red-700">
            This order was cancelled.
          </div>
        ) : (
          <ol className="mt-7 grid gap-5 sm:grid-cols-4">
            {STEPS.map((step, index) => {
              const active = index <= currentStep;
              return (
                <li key={step} className="relative text-center">
                  {index < STEPS.length - 1 && (
                    <span className={`absolute left-[calc(50%+22px)] right-[calc(-50%+22px)] top-5 hidden h-0.5 sm:block ${index < currentStep ? "bg-brand" : "bg-gray-200"}`} />
                  )}
                  <div className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ring-4 ring-white ${active ? "bg-brand text-white shadow-sm shadow-green-900/20" : "bg-gray-100 text-gray-400"}`}>
                    {active && index < currentStep ? "✓" : index + 1}
                  </div>
                  <p className={`mt-2 text-sm capitalize ${active ? "font-semibold text-gray-900" : "text-gray-400"}`}>
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>
        )}

        {order.status === "delivered" && (
          <Link
            href={`/invoice/${order._id}`}
            className="mt-7 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            View invoice
          </Link>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-gray-500">Loading order status...</p>}>
      <TrackOrderContent />
    </Suspense>
  );
}
