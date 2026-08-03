"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import TrendChart from "@/components/TrendChart";
import {
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Users,
  Package,
  PieChart,
  Repeat,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Kpis {
  revenue: string;
  orders: number;
  units_sold: number;
  customers: number;
  avg_order_value: string;
}

interface TrendPoint {
  date: string;
  orders: number;
  revenue: string;
}

interface StatusMix {
  status: string;
  count: number;
}

interface TopProduct {
  product_id: number;
  name: string;
  units: number;
}

interface CategoryPerf {
  category: string;
  units: number;
  revenue: string;
}

interface CustomerAnalytics {
  unique_customers: number;
  repeat_customers: number;
  new_customers: number;
  repeat_rate: number;
  avg_order_value: string;
}

interface Overview {
  kpis: Kpis;
  trend: TrendPoint[];
  status_mix: StatusMix[];
  top_products: TopProduct[];
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [categories, setCategories] = useState<CategoryPerf[]>([]);
  const [customers, setCustomers] = useState<CustomerAnalytics | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [ov, cat, cust] = await Promise.all([
        fetchWithAuth(`${API_BASE_URL}/api/v1/analytics/overview/?days=${days}`),
        fetchWithAuth(`${API_BASE_URL}/api/v1/analytics/categories/`),
        fetchWithAuth(`${API_BASE_URL}/api/v1/analytics/customers/?days=${days}`),
      ]);
      setOverview(await ov.json());
      setCategories(await cat.json());
      setCustomers(await cust.json());
    } catch {
      console.error("Failed to fetch analytics");
    }
  }, [days]);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    fetchData().finally(() => setLoading(false));
  }, [router, fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const maxCatRevenue = Math.max(...categories.map((c) => Number(c.revenue)), 1);

  const kpiCards = [
    { title: "Revenue", value: `$${Number(overview?.kpis.revenue ?? 0).toLocaleString()}`, icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Orders", value: String(overview?.kpis.orders ?? 0), icon: ShoppingCart, color: "text-primary-600", bg: "bg-primary-50" },
    { title: "Units Sold", value: String(overview?.kpis.units_sold ?? 0), icon: Package, color: "text-secondary-600", bg: "bg-secondary-50" },
    { title: "Customers", value: String(overview?.kpis.customers ?? 0), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Avg Order", value: `$${overview?.kpis.avg_order_value ?? 0}`, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Insights and trends across your store.
          </p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <div className={`inline-flex rounded-lg ${c.bg} p-3`}>
                <Icon size={20} className={c.color} />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{c.value}</p>
              <p className="text-sm font-medium text-gray-600">{c.title}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Revenue Trend</h2>
              <p className="text-sm text-gray-500">Daily revenue, last {days} days.</p>
            </div>
            <TrendingUp size={20} className="text-gray-400" />
          </div>
          <TrendChart data={overview?.trend ?? []} />
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Status Mix</h2>
              <p className="text-sm text-gray-500">Orders by status.</p>
            </div>
            <PieChart size={20} className="text-gray-400" />
          </div>
          <div className="space-y-3">
            {(overview?.status_mix ?? []).map((s) => {
              const total = overview?.status_mix.reduce((a, b) => a + b.count, 0) || 0;
              const pct = total ? Math.round((s.count / total) * 100) : 0;
              return (
                <div key={s.status}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700">
                      {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    </span>
                    <span className="text-gray-500">{s.count} · {pct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-gray-100">
                    <div
                      className={`h-2 rounded-full ${
                        STATUS_BADGE[s.status]?.split(" ")[0] ?? "bg-gray-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(overview?.status_mix ?? []).length === 0 && (
              <p className="text-sm text-gray-400">No orders.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center gap-2">
            <Package size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Top Products</h2>
          </div>
          <div className="space-y-3">
            {(overview?.top_products ?? []).map((p) => (
              <div key={p.product_id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
                <span className="text-sm font-medium text-gray-900">{p.name}</span>
                <span className="text-sm font-semibold text-gray-700">{p.units} sold</span>
              </div>
            ))}
            {(overview?.top_products ?? []).length === 0 && (
              <p className="text-sm text-gray-400">No sales yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center gap-2">
            <PieChart size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Category Performance</h2>
          </div>
          <div className="space-y-3">
            {categories.map((c) => (
              <div key={c.category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{c.category}</span>
                  <span className="text-gray-500">${Number(c.revenue).toLocaleString()}</span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full bg-gray-100">
                  <div
                    className="h-2 rounded-full bg-primary-400"
                    style={{ width: `${(Number(c.revenue) / maxCatRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="text-sm text-gray-400">No categorized sales.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center gap-2">
            <Repeat size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Customer Insights</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-2xl font-bold text-gray-900">{customers?.unique_customers ?? 0}</p>
              <p className="text-sm text-gray-600">Unique Customers</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-2xl font-bold text-gray-900">{customers?.repeat_customers ?? 0}</p>
              <p className="text-sm text-gray-600">Repeat Customers</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-2xl font-bold text-gray-900">
                {Math.round((customers?.repeat_rate ?? 0) * 100)}%
              </p>
              <p className="text-sm text-gray-600">Repeat Rate</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-2xl font-bold text-gray-900">{customers?.new_customers ?? 0}</p>
              <p className="text-sm text-gray-600">New Customers</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
