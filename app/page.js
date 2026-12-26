import { Suspense } from "react";
import ProductList from "@/components/ProductList";

export default function Home() {
  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-[#163d30] px-6 py-9 text-white shadow-[0_24px_70px_-38px_rgba(22,61,48,0.75)] sm:px-10 sm:py-12">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -right-1 top-4 h-40 w-40 rounded-full border border-white/10" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">ShopBD collection</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Find something you&apos;ll love.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
            Thoughtfully picked essentials for your everyday life, all in one place.
          </p>
        </div>
      </section>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">Explore products</h2>
          <p className="mt-1 text-sm text-gray-500">Browse the latest picks from our collection.</p>
        </div>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading products...</p>}>
        <ProductList />
      </Suspense>
    </div>
  );
}
