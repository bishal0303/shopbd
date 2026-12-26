import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

async function getProduct(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  return Product.findOne({ _id: id, isActive: true }).lean();
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<p className="py-10 text-center text-gray-500">Loading product...</p>}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const cartProduct = {
    productId: String(product._id),
    name: product.name,
    price: product.price,
    image: product.image,
    stock: product.stock,
  };

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand">
        <span aria-hidden="true">&larr;</span> Back to collection
      </Link>
      <div className="grid gap-6 overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-4 shadow-[0_20px_65px_-42px_rgba(24,37,31,0.5)] md:grid-cols-2 md:gap-10 md:p-7">
        <div className="overflow-hidden rounded-2xl bg-gray-100">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-start py-2 md:py-5">
          <p className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand">{product.category}</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold tracking-tight text-brand">{formatPrice(product.price)}</p>
          <div className="my-6 h-px w-full bg-gray-100" />
          <p className="text-base leading-7 text-gray-600">{product.description}</p>
          <div className="mt-8 w-full">
          <AddToCartButton product={cartProduct} />
          </div>
        </div>
      </div>
    </div>
  );
}
