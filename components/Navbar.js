"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/95 shadow-[0_4px_20px_-18px_rgba(24,37,31,0.35)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-gray-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-sm shadow-green-900/15">
            S
          </span>
          <span>Shop<span className="text-brand">BD</span></span>
        </Link>

        <div className="flex items-center gap-1.5 text-sm sm:gap-2">
          {(!user || user.role !== "admin") && (
            <Link href="/cart" className="relative rounded-xl px-3 py-2 font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950">
              Cart
              {count > 0 && (
                <span className="ml-1.5 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                  {count}
                </span>
              )}
            </Link>
          )}

          {!loading && user && (
            <>
              {user.role !== "admin" && (
                <Link href="/orders" className="rounded-xl px-3 py-2 font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950">
                  My Orders
                </Link>
              )}
              {user.role === "admin" && (
                <Link href="/admin" className="rounded-xl px-3 py-2 font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950">
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-xl border border-gray-200 px-3 py-2 font-medium text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-950"
              >
                Logout
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="rounded-xl px-3 py-2 font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-brand px-4 py-2 font-semibold text-white shadow-sm shadow-green-900/15 transition-all hover:-translate-y-0.3 hover:bg-brand-dark hover:shadow-md"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
