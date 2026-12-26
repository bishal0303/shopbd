import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import { requireUser } from "@/lib/auth";
import Order from "@/models/Order";

// GET /api/orders/:id/invoice  (customer: own delivered order)
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { user, error: authError } = await requireUser();
    if (authError) return authError;

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return error("Invalid order id", 400);

    const filter = user.role === "admin"
      ? { _id: id }
      : { _id: id, user: user._id };
    const order = await Order.findOne(filter).lean();
    if (!order) return error("Order not found", 404);
    if (order.status !== "delivered") {
      return error("Invoice is available after delivery", 409);
    }

    return success({
      invoiceNumber: `INV-${String(order._id).slice(-8).toUpperCase()}`,
      order,
    });
  } catch (err) {
    console.error("GET /api/orders/[id]/invoice", err);
    return error("Something went wrong", 500);
  }
}
