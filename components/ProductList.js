"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import { CATEGORIES } from "@/lib/categories";

export default function ProductList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const queryString = searchParams.toString();

  const [searchInput, setSearchInput] = useState(search);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const categoryMenuRef = useRef(null);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!categoryMenuRef.current?.contains(event.target)) {
        categoryMenuRef.current?.removeAttribute("open");
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape" && categoryMenuRef.current?.open) {
        categoryMenuRef.current.open = false;
        categoryMenuRef.current.querySelector("summary")?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (searchInput === search) return;

    const timeout = setTimeout(() => {
      const query = new URLSearchParams(queryString);
      const trimmedSearch = searchInput.trim();
      if (trimmedSearch) query.set("search", trimmedSearch);
      else query.delete("search");
      const nextQuery = query.toString();
      router.replace(nextQuery ? `/?${nextQuery}` : "/", { scroll: false });
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchInput, search, queryString, router]);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);

    setLoading(true);
    setError("");
    fetch(`/api/products?${query}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (!json.success) throw new Error(json.message);
        setProducts(json.data.products);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message || "Failed to load products");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, category]);

  function updateQuery(next) {
    const query = new URLSearchParams({ search: searchInput.trim(), category, ...next });
    for (const [key, value] of [...query]) if (!value) query.delete(key);
    router.push(`/?${query}`);
  }

  return (
    <div className="space-y-7">
      <div className="rounded-2xl border border-gray-200/80 bg-white p-3 shadow-[0_8px_30px_-24px_rgba(24,37,31,0.45)] sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          className="relative flex h-14.5 min-w-0 flex-none items-center sm:flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            updateQuery({ search: searchInput.trim() });
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path strokeLinecap="round" d="m16 16 4.2 4.2" />
          </svg>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="product-search-input h-full w-full rounded-xl border border-gray-200 bg-white py-0 pl-11 pr-11 text-sm leading-5 text-gray-900 shadow-sm placeholder:text-gray-400 transition hover:border-gray-300 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-900/5"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear product search"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-200 hover:text-gray-700"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          )}
        </form>
        <details ref={categoryMenuRef} className="group relative h-14.5 sm:w-60 sm:shrink-0">
          <summary className="flex h-full cursor-pointer list-none items-center gap-3 rounded-xl border border-emerald-100 bg-white px-3 shadow-sm transition hover:border-brand/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-900/10 [&::-webkit-details-marker]:hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-brand transition group-hover:bg-emerald-100">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="3" y="3" width="5" height="5" rx="1.2" />
                <rect x="12" y="3" width="5" height="5" rx="1.2" />
                <rect x="3" y="12" width="5" height="5" rx="1.2" />
                <rect x="12" y="12" width="5" height="5" rx="1.2" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Category
              </span>
              <span className={`block truncate text-sm capitalize ${category ? "font-semibold text-brand" : "font-medium text-gray-800"}`}>
                {category || "All categories"}
              </span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 group-open:rotate-180"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 7.5 5 5 5-5" />
            </svg>
          </summary>
          <div
            role="group"
            aria-label="Category options"
            className="absolute right-0 top-full z-30 mt-2 w-full min-w-60 rounded-2xl border border-gray-200/90 bg-white p-2 shadow-[0_20px_50px_-20px_rgba(24,37,31,0.28)] ring-1 ring-black/3"
          >
            <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
              Browse categories
            </p>
            <div className="space-y-1">
              {["", ...CATEGORIES].map((value) => {
                const selected = category === value;
                const label = value || "All categories";
                return (
                  <button
                    key={value || "all"}
                    type="button"
                    aria-current={selected ? "true" : undefined}
                    onClick={() => {
                      updateQuery({ category: value });
                      categoryMenuRef.current.open = false;
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm capitalize transition ${selected ? "bg-emerald-50 font-semibold text-brand" : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"}`}
                  >
                    <span>{label}</span>
                    {selected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="none"
                        className="h-4 w-4"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4 10 4 4 8-8" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </details>
      </div>
      </div>

      {loading ? (
        <p className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">Loading products...</p>
      ) : error ? (
        <p className="rounded-2xl border border-red-100 bg-red-50 py-16 text-center text-sm text-red-700">{error}</p>
      ) : products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-500">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
