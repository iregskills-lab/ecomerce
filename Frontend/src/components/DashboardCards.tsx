"use client";

import { useEffect, useState } from "react";
import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  PackageX,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { API_BASE_URL } from "@/lib/api";

interface Kpis {
  products: number;
  orders: number;
  revenue: string;
  low_stock: number;
  out_of_stock: number;
  total_items: number;
}

const statDefs: {
  title: string;
  key: keyof Kpis;
  format?: (v: string) => string;
  icon: React.ElementType;
  color: string;
  bg: string;
}[] = [
  {
    title: "Total Products",
    key: "products",
    icon: Package,
    color: "text-secondary-600",
    bg: "bg-secondary-50",
  },
  {
    title: "Total Orders",
    key: "orders",
    icon: ShoppingCart,
    color: "text-primary-600",
    bg: "bg-primary-50",
  },
  {
    title: "Revenue",
    key: "revenue",
    format: (v) => `$${Number(v).toLocaleString()}`,
    icon: DollarSign,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Low Stock",
    key: "low_stock",
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    title: "Out of Stock",
    key: "out_of_stock",
    icon: PackageX,
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

export default function DashboardCards() {
  const [kpis, setKpis] = useState<Kpis | null>(null);

  useEffect(() => {
    fetchWithAuth(`${API_BASE_URL}/api/v1/dashboard/summary/`)
      .then((res) => res.json())
      .then((data) => setKpis(data.kpis))
      .catch(() => console.error("Failed to fetch dashboard KPIs"));
  }, []);

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
      {statDefs.map((card) => {
        const Icon = card.icon;
        const raw = kpis ? String(kpis[card.key]) : "—";
        const value = card.format ? card.format(raw) : raw;
        return (
          <div
            key={card.title}
            className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            <div className={`inline-flex rounded-lg ${card.bg} p-3`}>
              <Icon size={20} className={card.color} />
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-600">{card.title}</p>
          </div>
        );
      })}
    </div>
  );
}
