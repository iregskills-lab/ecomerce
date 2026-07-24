"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardCards from "@/components/DashboardCards";
import { Package, TrendingUp, ArrowUpRight, ShoppingCart } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) return null;

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <DashboardCards />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <ShoppingCart size={20} className="text-gray-400" />
          </div>
          <p className="mt-1 text-sm text-gray-500">Latest 5 orders from your store.</p>
          <div className="mt-4 space-y-3">
            {[
              { id: "#ORD-001", customer: "John Doe", status: "Delivered", total: "$124.00" },
              { id: "#ORD-002", customer: "Jane Smith", status: "Processing", total: "$89.99" },
              { id: "#ORD-003", customer: "Bob Wilson", status: "Pending", total: "$245.00" },
              { id: "#ORD-004", customer: "Alice Brown", status: "Delivered", total: "$67.50" },
              { id: "#ORD-005", customer: "Charlie Lee", status: "Cancelled", total: "$199.00" },
            ].map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.id}</p>
                  <p className="text-xs text-gray-500">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{order.total}</p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      order.status === "Delivered"
                        ? "bg-emerald-100 text-emerald-700"
                        : order.status === "Processing"
                        ? "bg-blue-100 text-blue-700"
                        : order.status === "Pending"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Top Products</h2>
            <TrendingUp size={20} className="text-gray-400" />
          </div>
          <p className="mt-1 text-sm text-gray-500">Best selling products this month.</p>
          <div className="mt-4 space-y-3">
            {[
              { name: "Wireless Headphones", sales: 234, revenue: "$11,700" },
              { name: "Smart Watch", sales: 189, revenue: "$18,900" },
              { name: "Bluetooth Speaker", sales: 156, revenue: "$7,800" },
              { name: "Laptop Stand", sales: 142, revenue: "$4,260" },
              { name: "USB-C Hub", sales: 128, revenue: "$3,840" },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-50 text-secondary-600">
                    <Package size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.sales} sales</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold text-emerald-600">
                  {item.revenue}
                  <ArrowUpRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
