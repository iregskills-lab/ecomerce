"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminPage() {
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
    }
  }, [router]);

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Admin Panel</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        <Link
          href="/admin/products"
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
        >
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Manage Products</h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Add, edit, and delete products</p>
        </Link>
      </div>
    </div>
  );
}
