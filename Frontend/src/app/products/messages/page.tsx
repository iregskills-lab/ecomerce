"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { MessageCircle, Package, ArrowLeft, Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Conversation {
  id: number;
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

export default function CustomerMessagesPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetchWithAuth(`${BASE}/conversations/`);
      if (res.status === 401) return;
      const data = await res.json();
      setConversations(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    fetchData();
  }, [router, fetchData]);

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <button
        onClick={() => router.push("/products")}
        className="mb-4 flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-700"
      >
        <ArrowLeft size={16} />
        Back to Products
      </button>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500 text-white">
          <MessageCircle size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">My Messages</h1>
          <p className="text-sm text-gray-500">
            Conversations with store support about your products.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-gray-500">Loading...</p>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <MessageCircle size={40} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            No conversations yet
          </p>
          <p className="text-xs text-gray-400">
            Go to any product and tap the Ask button on it to get started.
          </p>
          <button
            onClick={() => router.push("/products")}
            className="mt-5 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => router.push(`/products/messages/${c.id}`)}
              className="flex w-full cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-primary-300 hover:shadow"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-gray-300">
                {c.product_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.product_image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Package size={24} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {c.product_name}
                </p>
                <p className="truncate text-sm text-gray-500">
                  {c.last_message?.body ?? "Start the conversation"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {c.unread_count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-500 px-1.5 text-xs font-semibold text-white">
                    {c.unread_count}
                  </span>
                )}
                <span className="text-xs text-gray-400">
                  {new Date(c.updated_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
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