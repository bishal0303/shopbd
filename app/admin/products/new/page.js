import { requireAdminPage } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  await requireAdminPage("/admin/products/new");

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Catalog</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-950">Add product</h2>
      </div>
      <ProductForm />
    </div>
  );
}
