"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { ShoppingCart, Package, ChevronDown, ChevronUp } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface OrderItem {
  id: number;
  product: { id: number; name: string } | null;
  quantity: number;
  unit_price: string;
}

interface Order {
  id: number;
  status: string;
  total: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function UserOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/api/v1/orders/`);
      const data = await res.json();
      setOrders(data);
    } catch {
      console.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    if (!localStorage.getItem("access")) {
      router.push("/auth/login");
      return;
    }
    fetchOrders();
  }, [router, fetchOrders]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="mt-1 text-sm text-gray-500">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-12">
          <ShoppingCart size={48} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">No orders yet</p>
          <p className="text-xs text-gray-400">
            Browse products and place your first order.
          </p>
          <button
            onClick={() => router.push("/products")}
            className="mt-4 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-gray-100 bg-white shadow-sm transition-all"
            >
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <Package size={18} />
                </div>

                <div className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">#{order.id}</p>
                  </div>

                  <div className="hidden md:block">
                    <p className="text-sm text-gray-700">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {order.items.map((i) => i.product?.name ?? "Deleted").join(", ")}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-600">
                      ${order.total}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-secondary-200 hover:bg-secondary-50 hover:text-secondary-600"
                >
                  {expandedId === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {expandedId === order.id && (
                <div className="border-t border-gray-100 px-5 py-4">
                  <div className="mb-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Order Date
                      </p>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Last Updated
                      </p>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(order.updated_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Product</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500">Qty</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500">Unit Price</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {order.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {item.product?.name ?? "Deleted"}
                            </td>
                            <td className="px-4 py-2 text-right text-sm text-gray-700">{item.quantity}</td>
                            <td className="px-4 py-2 text-right text-sm text-gray-700">${item.unit_price}</td>
                            <td className="px-4 py-2 text-right text-sm font-medium text-gray-900">
                              ${(item.quantity * parseFloat(item.unit_price)).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50 font-medium">
                          <td colSpan={3} className="px-4 py-2 text-right text-sm text-gray-700">Total</td>
                          <td className="px-4 py-2 text-right text-sm font-bold text-gray-900">${order.total}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}