import Link from "next/link";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="product-card-link group overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_3px_14px_-10px_rgba(24,37,31,0.35)] hover:-translate-y-1 hover:border-green-200 hover:shadow-[0_18px_36px_-22px_rgba(24,37,31,0.38)]"
    >
      <div className="overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          className="aspect-4/3 w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="p-3.5 sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand">{product.category}</p>
        <h3 className="mt-1.5 line-clamp-1 font-semibold text-gray-900 group-hover:text-brand">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-bold tracking-tight text-gray-950">{formatPrice(product.price)}</p>
          {product.stock === 0 && (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700">
              Out of stock
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
