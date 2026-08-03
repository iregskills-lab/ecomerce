"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  BarChart3,
  Download,
  Package,
  ShoppingCart,
  TrendingUp,
  FileText,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface SalesSummary {
  revenue: string;
  orders: number;
  avg_order_value: string;
  units_sold: number;
}

interface SalesSeries {
  period: string;
  orders: number;
  revenue: string;
  units: number;
}

interface SalesReport {
  start: string;
  end: string;
  group: string;
  summary: SalesSummary;
  series: SalesSeries[];
}

interface InventoryReport {
  product_count: number;
  total_units: number;
  inventory_value: number;
  low_stock_count: number;
  out_of_stock_count: number;
  low_stock_items: { id: number; name: string; sku: string; stock: number }[];
}

interface OrdersReport {
  status: string;
  count: number;
  value: string;
}

interface TopProduct {
  product_id: number;
  name: string;
  units: number;
  revenue: string;
}

type Tab = "sales" | "inventory" | "orders" | "top";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

function formatDate(iso: string) {
  return new Date(iso + (iso.endsWith("Z") ? "" : "T00:00:00")).toLocaleDateString();
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("sales");
  const [loading, setLoading] = useState(true);

  const [sales, setSales] = useState<SalesReport | null>(null);
  const [inventory, setInventory] = useState<InventoryReport | null>(null);
  const [orders, setOrders] = useState<OrdersReport[]>([]);
  const [top, setTop] = useState<TopProduct[]>([]);

  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const [start, setStart] = useState(weekAgo);
  const [end, setEnd] = useState(today);
  const [group, setGroup] = useState("day");

  const fetchSales = useCallback(async () => {
    const res = await fetchWithAuth(
      `${API_BASE_URL}/api/v1/reports/sales/?start=${start}&end=${end}&group=${group}`
    );
    setSales(await res.json());
  }, [start, end, group]);

  const fetchAll = useCallback(async () => {
    try {
      const [inv, ord, topRes] = await Promise.all([
        fetchWithAuth(`${API_BASE_URL}/api/v1/reports/inventory/`),
        fetchWithAuth(`${API_BASE_URL}/api/v1/reports/orders/`),
        fetchWithAuth(`${API_BASE_URL}/api/v1/reports/top-products/?limit=10`),
      ]);
      setInventory(await inv.json());
      setOrders(await ord.json());
      setTop(await topRes.json());
    } catch {
      console.error("Failed to fetch reports");
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    Promise.all([fetchSales(), fetchAll()]).finally(() => setLoading(false));
  }, [router, fetchSales, fetchAll]);

  const downloadCsv = () => {
    window.open(
      `${API_BASE_URL}/api/v1/reports/sales/export.csv?start=${start}&end=${end}&group=${group}`,
      "_blank"
    );
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "sales", label: "Sales", icon: TrendingUp },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "top", label: "Top Products", icon: BarChart3 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Extractable summaries with filters and export.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-primary-500 text-white"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
              }`}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "sales" && (
        <>
          <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Start
              </label>
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                End
              </label>
              <input
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Group by
              </label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              >
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
              </select>
            </div>
            <button
              onClick={downloadCsv}
              className="ml-auto flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>

          {sales && (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-4">
                {[
                  { label: "Revenue", value: `$${Number(sales.summary.revenue).toLocaleString()}` },
                  { label: "Orders", value: String(sales.summary.orders) },
                  { label: "Avg Order Value", value: `$${sales.summary.avg_order_value}` },
                  { label: "Units Sold", value: String(sales.summary.units_sold) },
                ].map((c) => (
                  <div key={c.label} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                    <p className="text-2xl font-bold text-gray-900">{c.value}</p>
                    <p className="text-sm font-medium text-gray-600">{c.label}</p>
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Period
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Orders
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Revenue
                      </th>
                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Units
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {sales.series.map((row) => (
                      <tr key={row.period} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-sm text-gray-900">{formatDate(row.period)}</td>
                        <td className="px-5 py-3 text-center text-sm text-gray-700">{row.orders}</td>
                        <td className="px-5 py-3 text-right text-sm font-medium text-gray-900">
                          ${Number(row.revenue).toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right text-sm text-gray-700">{row.units}</td>
                      </tr>
                    ))}
                    {sales.series.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-5 py-8 text-center text-sm text-gray-400">
                          No data in this range.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {tab === "inventory" && inventory && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-4">
            {[
              { label: "Products", value: String(inventory.product_count) },
              { label: "Total Units", value: String(inventory.total_units) },
              { label: "Inventory Value", value: `$${Number(inventory.inventory_value).toLocaleString()}` },
              { label: "Low Stock", value: String(inventory.low_stock_count) },
            ].map((c) => (
              <div key={c.label} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <p className="text-2xl font-bold text-gray-900">{c.value}</p>
                <p className="text-sm font-medium text-gray-600">{c.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
              <FileText size={18} className="text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Low Stock Items</h2>
            </div>
            {inventory.low_stock_items.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-400">
                No low stock items. Inventory levels are healthy.
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Product</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">SKU</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {inventory.low_stock_items.map((i) => (
                    <tr key={i.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">{i.name}</td>
                      <td className="px-5 py-3 text-sm text-gray-500">{i.sku || "—"}</td>
                      <td className="px-5 py-3 text-right text-sm font-semibold text-orange-600">{i.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === "orders" && (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">Count</th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o.status} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[o.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center text-sm text-gray-700">{o.count}</td>
                  <td className="px-5 py-3 text-right text-sm font-medium text-gray-900">${Number(o.value).toLocaleString()}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={3} className="px-5 py-8 text-center text-sm text-gray-400">No orders.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "top" && (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Product</th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">Units</th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {top.map((p) => (
                <tr key={p.product_id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-sm font-medium text-gray-900">{p.name}</td>
                  <td className="px-5 py-3 text-center text-sm text-gray-700">{p.units}</td>
                  <td className="px-5 py-3 text-right text-sm font-medium text-gray-900">${Number(p.revenue).toLocaleString()}</td>
                </tr>
              ))}
              {top.length === 0 && (
                <tr><td colSpan={3} className="px-5 py-8 text-center text-sm text-gray-400">No sales yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
