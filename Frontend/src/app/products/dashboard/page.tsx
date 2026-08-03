"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  ShoppingCart,
  Package,
  PackageOpen,
  TrendingUp,
  Clock,
  CheckCircle,
  MessageCircle,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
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
    fetchOrders();
  }, [fetchOrders]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + parseFloat(o.total), 0)
    .toFixed(2);
  const recentOrders = orders.slice(0, 5);

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingCart,
      tile: "bg-primary-50 text-primary-600",
      chip: totalOrders > 0 ? { text: `${totalOrders} placed`, cls: "bg-primary-50 text-primary-700" } : null,
    },
    {
      label: "Pending",
      value: pendingOrders,
      icon: Clock,
      tile: "bg-orange-50 text-orange-600",
      chip: pendingOrders > 0 ? { text: "In progress", cls: "bg-orange-50 text-orange-700" } : null,
    },
    {
      label: "Delivered",
      value: deliveredOrders,
      icon: CheckCircle,
      tile: "bg-emerald-50 text-emerald-600",
      chip: deliveredOrders > 0 ? { text: `${deliveredOrders} received`, cls: "bg-emerald-50 text-emerald-700" } : null,
    },
    {
      label: "Total Spent",
      value: `$${totalSpent}`,
      icon: TrendingUp,
      tile: "bg-secondary-50 text-secondary-600",
      positive: true,
    },
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-16 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-500" />
        <p className="mt-4 text-gray-500">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gray-950">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <nav className="flex items-center gap-1.5 text-sm text-gray-400">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight size={14} />
            <span className="text-white">My Dashboard</span>
          </nav>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-2xl font-extrabold text-white shadow-xl shadow-primary-500/30">
                U
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white">
                  Welcome back!
                </h1>
                <p className="mt-1 text-gray-300">
                  Here&apos;s a summary of your shopping activity.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition-colors hover:bg-primary-600"
              >
                <PackageOpen size={16} /> Browse Products
              </Link>
              <Link
                href="/products/messages"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
              >
                <MessageCircle size={16} /> My Messages
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="-translate-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tile}`}>
                      <Icon size={20} />
                    </div>
                    {s.chip && (
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.chip.cls}`}>
                        {s.chip.text}
                      </span>
                    )}
                  </div>
                  <p className={`mt-4 text-3xl font-extrabold ${s.positive ? "text-emerald-600" : "text-gray-900"}`}>
                    {s.value}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-gray-500">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick actions */}
        <div className="mb-2 flex flex-col gap-6 sm:flex-row">
          <Link
            href="/products"
            className="group flex flex-1 items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-primary-200 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <ShoppingCart size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">Continue Shopping</p>
              <p className="text-sm text-gray-500">Explore our latest products</p>
            </div>
            <ArrowUpRight size={18} className="text-gray-400 transition-all group-hover:translate-x-0.5 group-hover:text-primary-500" />
          </Link>
          <Link
            href="/products/orders"
            className="group flex flex-1 items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-secondary-200 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-50 text-secondary-600">
              <PackageOpen size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">View All Orders</p>
              <p className="text-sm text-gray-500">Track and manage your purchases</p>
            </div>
            <ArrowUpRight size={18} className="text-gray-400 transition-all group-hover:translate-x-0.5 group-hover:text-secondary-500" />
          </Link>
          <Link
            href="/products/messages"
            className="group flex flex-1 items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-emerald-200 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageCircle size={20} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">Customer Support</p>
              <p className="text-sm text-gray-500">Chat with our team anytime</p>
            </div>
            <ArrowUpRight size={18} className="text-gray-400 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-500" />
          </Link>
        </div>

        {/* Recent orders */}
        <div className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-extrabold tracking-tight text-gray-900">Recent Orders</h2>
            {recentOrders.length > 0 && (
              <Link href="/products/orders" className="flex items-center gap-1 text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700">
                View all <ChevronRight size={16} />
              </Link>
            )}
          </div>

          {recentOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white p-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-gray-300">
                <PackageOpen size={32} />
              </div>
              <p className="mt-4 text-base font-semibold text-gray-700">No orders yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Browse products and place your first order to see it here.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition-colors hover:bg-primary-600"
              >
                <ShoppingCart size={16} /> Start Shopping
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/60 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-5 py-3.5">Items</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Total</th>
                      <th className="px-5 py-3.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-gray-50 transition-colors last:border-0 hover:bg-gray-50/50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">Order #{order.id}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.created_at).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-700">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                          <p className="max-w-[220px] truncate text-xs text-gray-500">
                            {order.items.map((i) => i.product?.name ?? "Deleted").join(", ")}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-bold text-emerald-600">
                          ${order.total}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href="/products/orders"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
                          >
                            <ArrowUpRight size={16} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}