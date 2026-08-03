"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardCards from "@/components/DashboardCards";
import TrendChart from "@/components/TrendChart";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  ShoppingCart,
  TrendingUp,
  Package,
  Link as LinkIcon,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface RecentOrder {
  id: number;
  customer: string;
  status: string;
  total: string;
  items_count: number;
  created_at: string;
}

interface TopProduct {
  product_id: number;
  name: string;
  units: number;
}

interface TrendPoint {
  date: string;
  orders: number;
  revenue: string;
}

interface Summary {
  kpis: {
    products: number;
    orders: number;
    revenue: string;
    low_stock: number;
    out_of_stock: number;
  };
  recent_orders: RecentOrder[];
  top_products: TopProduct[];
  trend: TrendPoint[];
}

const ORDER_STATUS: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    setAuthorized(true);
    fetchWithAuth(`${API_BASE_URL}/api/v1/dashboard/summary/`)
      .then((res) => res.json())
      .then(setSummary)
      .catch(() => console.error("Failed to fetch dashboard summary"));
  }, [router]);

  if (!authorized) return null;

  const orders = summary?.recent_orders ?? [];
  const topProducts = summary?.top_products ?? [];
  const trend = summary?.trend ?? [];

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <DashboardCards />

      <div className="mt-8 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Revenue Trend</h2>
            <p className="text-sm text-gray-500">Daily revenue over the last 30 days.</p>
          </div>
          <TrendingUp size={20} className="text-gray-400" />
        </div>
        <TrendChart data={trend} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <ShoppingCart size={20} className="text-gray-400" />
          </div>
          <p className="mt-1 text-sm text-gray-500">Latest non-cancelled orders.</p>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-gray-400">No orders yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">#{order.id}</p>
                    <p className="text-xs text-gray-500">{order.customer}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      ${order.total}
                    </p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        ORDER_STATUS[order.status] ?? "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Top Products</h2>
            <TrendingUp size={20} className="text-gray-400" />
          </div>
          <p className="mt-1 text-sm text-gray-500">Best sellers by units sold.</p>
          {topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-gray-400">No sales yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {topProducts.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-50 text-secondary-600">
                      <Package size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <a
                        href={`/admin/products`}
                        className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-primary-600"
                      >
                        <LinkIcon size={12} />
                        View product
                      </a>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {item.units} sold
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
