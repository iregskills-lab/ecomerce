"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  Warehouse,
  Package,
  AlertTriangle,
  PackageX,
  ArrowDownToLine,
  History,
  Plus,
  Minus,
  X,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  stock_quantity: number;
  reorder_level: number;
  status: "in_stock" | "low" | "out";
}

interface InventorySummary {
  product_count: number;
  total_items: number;
  low_stock: number;
  out_of_stock: number;
}

const STATUS_BADGE: Record<string, string> = {
  in_stock: "bg-emerald-100 text-emerald-700",
  low: "bg-orange-100 text-orange-700",
  out: "bg-red-100 text-red-700",
};

const STATUS_LABEL: Record<string, string> = {
  in_stock: "In Stock",
  low: "Low Stock",
  out: "Out of Stock",
};

export default function AdminInventoryPage() {
  const router = useRouter();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState("");
  const [movementType, setMovementType] = useState("adjustment");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchInventory = useCallback(async () => {
    try {
      const [listRes, summaryRes] = await Promise.all([
        fetchWithAuth(`${API_BASE_URL}/api/v1/inventory/`),
        fetchWithAuth(`${API_BASE_URL}/api/v1/inventory/summary/`),
      ]);
      setItems(await listRes.json());
      setSummary(await summaryRes.json());
    } catch {
      console.error("Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    fetchInventory();
  }, [router, fetchInventory]);

  const filtered = useMemo(
    () => items.filter((i) => filter === "all" || i.status === filter),
    [items, filter]
  );

  const openAdjust = (item: InventoryItem) => {
    setAdjusting(item);
    setQuantity("");
    setMovementType(item.status === "out" ? "restock" : "adjustment");
    setReason("");
    setError("");
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetchWithAuth(
        `${API_BASE_URL}/api/v1/inventory/adjust/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product: adjusting.id,
            quantity: parseInt(quantity, 10),
            movement_type: movementType,
            reason,
          }),
        }
      );
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to adjust stock");
        return;
      }
      setAdjusting(null);
      fetchInventory();
    } catch {
      setError("Failed to adjust stock");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Products",
      value: String(summary?.product_count ?? 0),
      icon: Package,
      color: "text-secondary-600",
      bg: "bg-secondary-50",
    },
    {
      title: "Total Items",
      value: String(summary?.total_items ?? 0),
      icon: Warehouse,
      color: "text-primary-600",
      bg: "bg-primary-50",
    },
    {
      title: "Low Stock",
      value: String(summary?.low_stock ?? 0),
      icon: AlertTriangle,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Out of Stock",
      value: String(summary?.out_of_stock ?? 0),
      icon: PackageX,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and adjust your stock levels.
          </p>
        </div>
        <a
          href="/admin/inventory/movements"
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <History size={18} />
          Movement History
        </a>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
            >
              <div className={`inline-flex rounded-lg ${card.bg} p-3`}>
                <Icon size={20} className={card.color} />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
            </div>
          );
        })}
      </div>

      <div className="mb-4 flex gap-2">
        {(["all", "low", "out"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-primary-500 text-white"
                : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
            }`}
          >
            {f === "all" ? "All" : f === "low" ? "Low Stock" : "Out of Stock"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Product
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                SKU
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Stock
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Reorder Level
              </th>
              <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-gray-50">
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">
                  {item.sku || "—"}
                </td>
                <td className="px-5 py-4 text-center text-sm font-semibold text-gray-900">
                  {item.stock_quantity}
                </td>
                <td className="px-5 py-4 text-center text-sm text-gray-600">
                  {item.reorder_level}
                </td>
                <td className="px-5 py-4 text-center">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_BADGE[item.status]
                    }`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => openAdjust(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3 py-1.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95"
                  >
                    <ArrowDownToLine size={15} />
                    Adjust
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center p-12">
            <Warehouse size={48} className="text-gray-300" />
            <p className="mt-4 text-sm font-medium text-gray-500">
              No products match this filter
            </p>
          </div>
        )}
      </div>

      {adjusting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAdjust}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Adjust Stock</h2>
                <p className="text-sm text-gray-500">{adjusting.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdjusting(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mb-4 text-sm text-gray-600">
              Current stock:{" "}
              <span className="font-semibold text-gray-900">
                {adjusting.stock_quantity}
              </span>
            </p>

            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Change
            </label>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = parseInt(quantity, 10) || 0;
                  setQuantity(String(v - 1));
                }}
                className="rounded-lg border border-gray-300 p-2 text-gray-600 transition-colors hover:bg-gray-50"
              >
                <Minus size={16} />
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-semibold text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
              <button
                type="button"
                onClick={() => {
                  const v = parseInt(quantity, 10) || 0;
                  setQuantity(String(v + 1));
                }}
                className="rounded-lg border border-gray-300 p-2 text-gray-600 transition-colors hover:bg-gray-50"
              >
                <Plus size={16} />
              </button>
            </div>

            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Movement Type
            </label>
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value)}
              className="mb-4 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            >
              <option value="adjustment">Adjustment</option>
              <option value="restock">Restock</option>
            </select>

            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Reason (optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. damaged goods, new shipment"
              className="mb-4 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAdjusting(null)}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95 disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
