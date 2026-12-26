import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";

async function AdminGate({ children }) {
  await requireAdminPage();
  return children;
}

export default function AdminLayout({ children }) {
  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-5 rounded-3xl bg-[#163d30] p-5 text-white shadow-[0_24px_70px_-38px_rgba(22,61,48,0.65)] sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">ShopBD workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Admin dashboard</h1>
        </div>
        <nav className="flex gap-2" aria-label="Admin navigation">
          <Link href="/admin/products" className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20">
            Products
          </Link>
          <Link href="/admin/orders" className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20">
            Orders
          </Link>
        </nav>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading dashboard...</p>}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}
