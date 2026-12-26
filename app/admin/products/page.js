import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import Product from "@/models/Product";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage() {
  await requireAdminPage("/admin/products");

  let products = [];
  let loadError = "";
  try {
    await connectDB();
    products = await Product.find().sort({ createdAt: -1 }).lean();
  } catch (err) {
    console.error("Admin products", err);
    loadError = "Failed to load products";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Catalog</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-950">Products <span className="text-base font-medium text-gray-400">({products.length})</span></h2>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
        >
          Add product
        </Link>
      </div>

      {loadError && <p className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center text-sm text-red-700">{loadError}</p>}

      {!loadError && products.length === 0 && (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-white py-14 text-center text-sm text-gray-500">No products yet.</p>
      )}

      {products.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const id = String(p._id);
                return (
                  <tr key={id} className="transition hover:bg-gray-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl bg-gray-100 object-cover"
                        />
                        <span className="font-semibold text-gray-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600">{p.category}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-gray-600">{p.stock}</td>
                    <td className="px-4 py-3">
                      {p.isActive ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">Active</span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">Hidden</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${id}/edit`}
                          className="rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                        >
                          Edit
                        </Link>
                        <DeleteProductButton id={id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
