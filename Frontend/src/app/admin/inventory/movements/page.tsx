"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { History, ArrowLeft, Package } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Movement {
  id: number;
  product: { id: number; name: string; sku: string };
  quantity_change: number;
  movement_type: string;
  reason: string;
  created_by: string | null;
  created_at: string;
}

const TYPE_BADGE: Record<string, string> = {
  sale: "bg-blue-100 text-blue-700",
  return: "bg-emerald-100 text-emerald-700",
  restock: "bg-primary-50 text-primary-700",
  adjustment: "bg-gray-100 text-gray-700",
  initial: "bg-purple-100 text-purple-700",
};

const TYPE_LABEL: Record<string, string> = {
  sale: "Sale",
  return: "Return",
  restock: "Restock",
  adjustment: "Adjustment",
  initial: "Initial",
};

export default function InventoryMovementsPage() {
  const router = useRouter();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMovements = useCallback(async () => {
    try {
      const res = await fetchWithAuth(
        `${API_BASE_URL}/api/v1/inventory/movements/`
      );
      setMovements(await res.json());
    } catch {
      console.error("Failed to fetch movements");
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
    fetchMovements();
  }, [router, fetchMovements]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-4">
        <a
          href="/admin/inventory"
          className="rounded-lg border border-gray-300 p-2 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
        >
          <ArrowLeft size={18} />
        </a>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Movement History</h1>
          <p className="mt-1 text-sm text-gray-500">
            Every stock change, newest first.
          </p>
        </div>
      </div>

      {movements.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-12">
          <History size={48} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            No stock movements yet
          </p>
          <p className="text-xs text-gray-400">
            Adjustments and order stock changes will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Product
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Change
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Type
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Reason
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  By
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movements.map((m) => (
                <tr key={m.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {m.product.name}
                    </p>
                    <p className="text-xs text-gray-400">SKU: {m.product.sku}</p>
                  </td>
                  <td
                    className={`px-5 py-4 text-center text-sm font-bold ${
                      m.quantity_change < 0 ? "text-red-600" : "text-emerald-600"
                    }`}
                  >
                    {m.quantity_change > 0 ? "+" : ""}
                    {m.quantity_change}
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        TYPE_BADGE[m.movement_type] ?? "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {TYPE_LABEL[m.movement_type] ?? m.movement_type}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {m.reason || "—"}
                  </td>
                  <td className="px-5 py-4 text-center text-sm text-gray-600">
                    {m.created_by ?? "—"}
                  </td>
                  <td className="px-5 py-4 text-right text-sm text-gray-500">
                    {new Date(m.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {movements.length === 0 && (
        <div className="mt-6 flex justify-center">
          <a
            href="/admin/inventory"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            <Package size={18} />
            Go to Inventory
          </a>
        </div>
      )}
    </div>
  );
}
