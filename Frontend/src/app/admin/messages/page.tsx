"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { MessageCircle, Package, Search, Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Conversation {
  id: number;
  customer: number;
  customer_name: string;
  customer_email: string;
  product_id: number;
  product_name: string;
  product_price: string;
  product_image: string | null;
  status: string;
  last_message: { body: string; sender_role: string; created_at: string } | null;
  unread_count: number;
  updated_at: string;
}

const BASE = `${API_BASE_URL}/api/v1/messaging`;

export default function AdminMessagesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res = await fetchWithAuth(`${BASE}/conversations/`);
      if (res.status === 401) return;
      setConversations(await res.json());
    } catch {
      /* ignore */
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
    fetchData();
  }, [router, fetchData]);

  useEffect(() => {
    if (pathname === "/admin/messages") {
      const t = setInterval(fetchData, 5000);
      return () => clearInterval(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const filtered = conversations.filter(
    (c) =>
      c.product_name.toLowerCase().includes(search.toLowerCase()) ||
      c.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this conversation? This cannot be undone.")) return;
    try {
      const res = await fetchWithAuth(`${BASE}/conversations/${id}/`, {
        method: "DELETE",
      });
      if (res.ok || res.status === 204) {
        setConversations((prev) => prev.filter((c) => c.id !== id));
      }
    } catch {
      /* ignore */
    }
  };

  const openCount = conversations.filter((c) => c.status === "open").length;
  const unreadCount = conversations.reduce((a, c) => a + c.unread_count, 0);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">
            Product conversations between customers and support.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <span className="rounded-full bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700">
              {openCount} open
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              {unreadCount} unread
            </span>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or product..."
              className="h-10 w-56 rounded-lg border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-gray-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
          <MessageCircle size={40} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            {conversations.length === 0 ? "No conversations yet" : "No matches"}
          </p>
          <p className="text-xs text-gray-400">
            {conversations.length === 0
              ? "When customers ask about a product, it will show up here."
              : "Try a different search term."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {filtered.map((c) => (
            <div
              key={c.id}
              onClick={() => router.push(`/admin/messages/${c.id}`)}
              className="flex w-full cursor-pointer items-center gap-4 border-b border-gray-100 p-4 text-left transition-colors last:border-0 hover:bg-gray-50"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-gray-300">
                {c.product_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.product_image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Package size={20} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {c.product_name}
                  </p>
                  {c.status === "open" && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">
                      open
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {c.customer_name} · {c.customer_email}
                </p>
                <p className="mt-0.5 truncate text-sm text-gray-500">
                  {c.last_message
                    ? `${c.last_message.sender_role === "admin" ? "You: " : "Customer: "}${c.last_message.body}`
                    : "No messages"}
                </p>
              </div>
              {c.unread_count > 0 ? (
                <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-primary-500 px-2 text-xs font-semibold text-white">
                  {c.unread_count}
                </span>
              ) : (
                <span className="shrink-0 text-xs text-gray-400">
                  {new Date(c.updated_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(c.id);
                }}
                title="Delete conversation"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}