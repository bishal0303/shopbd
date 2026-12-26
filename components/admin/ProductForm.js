"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: CATEGORIES[0],
  image: "",
  stock: "0",
  isActive: true,
};

function isWholeNumber(value) {
  return /^\d+$/.test(String(value).trim());
}

function validate(form) {
  if (form.name.trim().length < 2) return "Name must be at least 2 characters";
  if (!form.description.trim()) return "Description is required";
  if (!isWholeNumber(form.price)) return "Price must be a whole number (BDT)";
  if (!form.category) return "Category is required";
  try {
    new URL(form.image);
  } catch {
    return "Image must be a valid URL";
  }
  if (!isWholeNumber(form.stock)) return "Stock must be a whole number";
  return "";
}

export default function ProductForm({ product }) {
  const isEdit = Boolean(product);
  const router = useRouter();
  const [form, setForm] = useState(
    isEdit
      ? { ...product, price: String(product.price), stock: String(product.stock) }
      : EMPTY
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate(form);
    if (message) return setError(message);

    setError("");
    setSubmitting(true);
    try {
      const body = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        stock: Number(form.stock),
        isActive: form.isActive,
      };
      const res = await fetch(isEdit ? `/api/products/${product._id}` : "/api/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSubmitting(false);
    }
  }

  const input = "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-green-900/5";

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7"
    >
      <label className="block space-y-1 text-sm">
        <span className="font-semibold text-gray-700">Name</span>
        <input type="text" value={form.name} onChange={set("name")} className={input} required />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-semibold text-gray-700">Description</span>
        <textarea
          rows={4}
          value={form.description}
          onChange={set("description")}
          className={input}
          required
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-semibold text-gray-700">Price (BDT)</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={set("price")}
            className={input}
            required
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-semibold text-gray-700">Stock</span>
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={set("stock")}
            className={input}
            required
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-semibold text-gray-700">Category</span>
        <select value={form.category} onChange={set("category")} className={`${input} capitalize`}>
          {/* Keep an existing category that is not in the list */}
          {!CATEGORIES.includes(form.category) && form.category && (
            <option value={form.category}>{form.category}</option>
          )}
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-semibold text-gray-700">Image URL</span>
        <input type="url" value={form.image} onChange={set("image")} className={input} required />
      </label>
      {form.image && (
        <img src={form.image} alt="Preview" className="h-28 w-28 rounded-2xl bg-gray-100 object-cover" />
      )}

      <label className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
        <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="h-4 w-4 accent-[#176b4d]" />
        <span>Active (visible in store)</span>
      </label>

      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex gap-3">
        <button
          disabled={submitting}
          className="rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Add product"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
