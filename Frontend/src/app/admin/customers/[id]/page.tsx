"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  ShoppingCart,
  DollarSign,
  Package,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Order {
  id: number;
  status: string;
  total: string;
  items_count: number;
  created_at: string;
}

interface CustomerDetail {
  id: number;
  username: string;
  email: string;
  phone_number: string | null;
  total_orders: number;
  total_spent: string;
  avg_order_value: string | null;
  last_order: string | null;
  joined_at: string;
  orders: Order[];
}

const ORDER_STATUS: Record<string, string> = {
  pending: "bg-orange-100 text-orange-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomer = useCallback(async () => {
    try {
      const res = await fetchWithAuth(
        `${API_BASE_URL}/api/v1/customers/${id}/`
      );
      if (res.status === 404) {
        setCustomer(null);
        return;
      }
      setCustomer(await res.json());
    } catch {
      console.error("Failed to fetch customer");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    fetchCustomer();
  }, [router, fetchCustomer]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-6 lg:p-8">
        <a
          href="/admin/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft size={16} />
          Back to customers
        </a>
        <p className="text-sm text-gray-500">Customer not found.</p>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Orders",
      value: String(customer.total_orders),
      icon: ShoppingCart,
      color: "text-primary-600",
      bg: "bg-primary-50",
    },
    {
      title: "Total Spent",
      value: `$${Number(customer.total_spent).toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Avg Order Value",
      value: `$${Number(customer.avg_order_value ?? 0).toLocaleString()}`,
      icon: TrendingUp,
      color: "text-secondary-600",
      bg: "bg-secondary-50",
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      <a
        href="/admin/customers"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft size={16} />
        Back to customers
      </a>

      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-50 text-secondary-600">
          <User size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{customer.username}</h1>
          <p className="text-sm text-gray-500">Customer since {new Date(customer.joined_at).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="mb-6 grid gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <Mail size={18} className="text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Email</p>
            <p className="text-sm font-medium text-gray-900">
              {customer.email || "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Phone size={18} className="text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Phone</p>
            <p className="text-sm font-medium text-gray-900">
              {customer.phone_number || "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar size={18} className="text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Last Order</p>
            <p className="text-sm font-medium text-gray-900">
              {customer.last_order
                ? new Date(customer.last_order).toLocaleDateString()
                : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {statCards.map((card) => {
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

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
          <Package size={18} className="text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900">Order History</h2>
        </div>

        {customer.orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10">
            <Package size={40} className="text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">No orders yet.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Order
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Items
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Total
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customer.orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <a
                      href={`/admin/orders`}
                      className="text-sm font-semibold text-primary-600 hover:underline"
                    >
                      #{order.id}
                    </a>
                  </td>
                  <td className="px-5 py-4 text-center text-sm text-gray-700">
                    {order.items_count}
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        ORDER_STATUS[order.status] ?? "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right text-sm font-semibold text-gray-900">
                    ${order.total}
                  </td>
                  <td className="px-5 py-4 text-right text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
