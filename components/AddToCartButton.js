"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";

export default function AddToCartButton({ product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (product.stock === 0) {
    return <p className="inline-flex rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">Out of stock</p>;
  }

  function handleAdd() {
    addItem(product, quantity);
    setAdded(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="qty" className="text-sm font-semibold text-gray-700">Quantity</label>
        <input
          id="qty"
          type="number"
          min={1}
          max={product.stock}
          value={quantity}
          onChange={(e) =>
            setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, product.stock)))
          }
          className="w-20 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-center font-medium focus:border-brand focus:bg-white focus:outline-none"
        />
        <span className="text-sm text-gray-500">{product.stock} available</span>
      </div>
      <button
        onClick={handleAdd}
        className="w-full rounded-xl bg-brand px-6 py-3.5 font-semibold text-white shadow-sm shadow-green-900/15 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-md sm:w-auto"
      >
        Add to cart
      </button>
      {added && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Added to cart. <Link href="/cart" className="font-semibold underline underline-offset-2">View cart</Link>
        </p>
      )}
    </div>
  );
}
