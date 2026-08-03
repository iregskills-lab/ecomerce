"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { Settings, Save, Store, Boxes, ShoppingCart, LayoutGrid, AlertTriangle } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface SiteSettings {
  store_name: string;
  store_tagline: string;
  currency: string;
  support_email: string;
  support_phone: string;
  default_reorder_level: number;
  low_stock_alert_enabled: boolean;
  auto_deduct_stock: boolean;
  products_per_page: number;
}

const initial: SiteSettings = {
  store_name: "",
  store_tagline: "",
  currency: "USD",
  support_email: "",
  support_phone: "",
  default_reorder_level: 0,
  low_stock_alert_enabled: true,
  auto_deduct_stock: true,
  products_per_page: 12,
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    fetchWithAuth(`${API_BASE_URL}/api/v1/settings/`)
      .then((res) => res.json())
      .then(setForm)
      .catch(() => console.error("Failed to fetch settings"))
      .finally(() => setLoading(false));
  }, [router]);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetchWithAuth(`${API_BASE_URL}/api/v1/settings/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setMessage("Failed to save settings.");
        return;
      }
      const data = await res.json();
      setForm(data);
      setMessage("Settings saved successfully.");
    } catch {
      setMessage("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100";
  const labelCls =
    "mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-400";

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary-50 p-2.5 text-primary-600">
            <Settings size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">
              Configure your store profile and platform behaviour.
            </p>
          </div>
        </div>
        {message && (
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-600">
            {message}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Store size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Store Profile</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Store Name</label>
              <input className={inputCls} value={form.store_name} onChange={(e) => set("store_name", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Tagline</label>
              <input className={inputCls} value={form.store_tagline} onChange={(e) => set("store_tagline", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Currency</label>
              <input className={inputCls} value={form.currency} onChange={(e) => set("currency", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Support Email</label>
              <input type="email" className={inputCls} value={form.support_email} onChange={(e) => set("support_email", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Support Phone</label>
              <input className={inputCls} value={form.support_phone} onChange={(e) => set("support_phone", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Boxes size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Inventory</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Default Reorder Level</label>
              <input
                type="number"
                className={inputCls}
                value={form.default_reorder_level}
                onChange={(e) => set("default_reorder_level", Number(e.target.value))}
              />
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.low_stock_alert_enabled}
                  onChange={(e) => set("low_stock_alert_enabled", e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-500 focus:ring-primary-400"
                />
                <span className="text-sm font-medium text-gray-700">
                  Low stock alerts enabled
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ShoppingCart size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Orders</h2>
          </div>
          <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Auto-deduct stock on order</p>
                <p className="text-xs text-gray-500">
                  Decrement inventory and log a sale movement when an order is placed.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.auto_deduct_stock}
                onChange={(e) => set("auto_deduct_stock", e.target.checked)}
                className="h-5 w-5 rounded border-gray-300 text-primary-500 focus:ring-primary-400"
              />
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <LayoutGrid size={18} className="text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Catalog</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Products Per Page</label>
              <input
                type="number"
                className={inputCls}
                value={form.products_per_page}
                onChange={(e) => set("products_per_page", Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <AlertTriangle size={14} />
            Changes apply immediately to new orders and defaults.
          </span>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
