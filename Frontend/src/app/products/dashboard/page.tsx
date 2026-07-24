"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Link from "next/link";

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
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function UserDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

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
  }, [router]);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetchWithAuth("http://127.0.0.1:8000/api/v1/orders/");
      const data = await res.json();
      setOrders(data);
    } catch {
      console.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + parseFloat(o.total), 0)
    .toFixed(2);
  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here&apos;s a summary of your orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Orders</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
              <ShoppingCart size={18} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{totalOrders}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Pending</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <Clock size={18} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{pendingOrders}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Delivered</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle size={18} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {orders.filter((o) => o.status === "delivered").length}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Spent</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-50 text-secondary-600">
              <TrendingUp size={18} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">${totalSpent}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/products"
          className="flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600"
        >
          <Package size={18} />
          Browse Products
        </Link>
        <Link
          href="/products/orders"
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <ShoppingCart size={18} />
          View All Orders
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
        {recentOrders.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-8">
            <ShoppingCart size={36} className="text-gray-300" />
            <p className="mt-3 text-sm font-medium text-gray-500">No orders yet</p>
            <p className="text-xs text-gray-400">
              Browse products and place your first order.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <Package size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    &nbsp;&middot;&nbsp;
                    {order.items.map((i) => i.product?.name ?? "Deleted").join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-emerald-600">
                    ${order.total}
                  </p>
                </div>
                <Link
                  href={`/products/orders`}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-secondary-200 hover:bg-secondary-50 hover:text-secondary-600"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}