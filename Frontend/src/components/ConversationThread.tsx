"use client";

import { useEffect, useRef, useState } from "react";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { ArrowLeft, Send, Package } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Message {
  id: number;
  sender: number;
  sender_name: string;
  sender_role: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

interface Conversation {
  id: number;
  customer_name: string;
  product_id: number;
  product_name: string;
  product_price: string;
  product_image: string | null;
  status: string;
  messages: Message[];
}

const BASE = `${API_BASE_URL}/api/v1/messaging`;

function isAdmin() {
  return localStorage.getItem("role") === "admin";
}

function timeLabel(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
    ", " +
    d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function ConversationThread({
  conversationId,
  onBack,
}: {
  conversationId: string;
  onBack: () => void;
}) {
  const me = isAdmin() ? "admin" : "user";
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const res = await fetchWithAuth(`${BASE}/conversations/${conversationId}/`);
      if (!res.ok) return;
      setConversation(await res.json());
    } catch {
      /* ignore */
    }
  };

  const markRead = async () => {
    try {
      await fetchWithAuth(`${BASE}/conversations/${conversationId}/read/`, {
        method: "POST",
      });
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
    markRead();
    const t = setInterval(() => {
      load();
      markRead();
    }, 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      const res = await fetchWithAuth(`${BASE}/conversations/${conversationId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Failed to send");
        return;
      }
      setText("");
      await load();
      inputRef.current?.focus();
    } catch {
      setError("Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
        <button
          onClick={onBack}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-primary-50 text-primary-600">
          {conversation?.product_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={conversation.product_image}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={18} />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {conversation?.product_name ?? "Loading..."}
          </p>
          <p className="text-xs text-gray-500">
            {me === "admin"
              ? `Customer: ${conversation?.customer_name ?? "…"}`
              : "Store support"} · ${Number(conversation?.product_price ?? 0).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-5 scrollbar-thin">
        {(conversation?.messages ?? []).map((m) => {
          const mine = m.sender_role === me;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  mine
                    ? "rounded-br-sm bg-primary-500 text-white"
                    : "rounded-bl-sm bg-gray-100 text-gray-800"
                }`}
              >
                <p>{m.body}</p>
                <p
                  className={`mt-1 text-[10px] ${mine ? "text-primary-100" : "text-gray-400"}`}
                >
                  {timeLabel(m.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        {(conversation?.messages ?? []).length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            No messages yet. Ask away!
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-gray-200 p-3">
        <div className="flex items-end gap-2">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Write a message..."
            className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
          <button
            onClick={send}
            disabled={sending || !text.trim() || conversation?.status === "closed"}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500 text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}