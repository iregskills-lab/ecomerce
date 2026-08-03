"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { Users, Search, User, Eye } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Customer {
  id: number;
  username: string;
  email: string;
  phone_number: string | null;
  total_orders: number;
  total_spent: string;
  last_order: string | null;
  joined_at: string;
}

export default function AdminCustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("spent");

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetchWithAuth(
        `${API_BASE_URL}/api/v1/customers/`
      );
      setCustomers(await res.json());
    } catch {
      console.error("Failed to fetch customers");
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
    fetchCustomers();
  }, [router, fetchCustomers]);

  const filtered = useMemo(() => {
    const list = customers.filter(
      (c) =>
        c.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    list.sort((a, b) => {
      if (sortBy === "spent") return Number(b.total_spent) - Number(a.total_spent);
      if (sortBy === "orders") return b.total_orders - a.total_orders;
      return new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime();
    });
    return list;
  }, [customers, searchTerm, sortBy]);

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
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="mt-1 text-sm text-gray-500">
          {customers.length} customer{customers.length !== 1 ? "s" : ""} in total
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-4 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        >
          <option value="spent">Sort: Total Spent</option>
          <option value="orders">Sort: Orders</option>
          <option value="joined">Sort: Newest</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-12">
          <Users size={48} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">No customers found</p>
          <p className="text-xs text-gray-400">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Customer
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Phone
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Orders
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Total Spent
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Last Order
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((customer) => (
                <tr key={customer.id} className="transition-colors hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-50 text-secondary-600">
                        <User size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {customer.username}
                        </p>
                        <p className="text-xs text-gray-400">
                          {customer.email || "No email"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {customer.phone_number || "—"}
                  </td>
                  <td className="px-5 py-4 text-center text-sm text-gray-700">
                    {customer.total_orders}
                  </td>
                  <td className="px-5 py-4 text-center text-sm font-semibold text-emerald-600">
                    ${Number(customer.total_spent).toLocaleString()}
                  </td>
                  <td className="px-5 py-4 text-center text-sm text-gray-500">
                    {customer.last_order
                      ? new Date(customer.last_order).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <a
                      href={`/admin/customers/${customer.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600"
                    >
                      <Eye size={16} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
