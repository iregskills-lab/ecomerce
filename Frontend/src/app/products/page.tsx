"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  price: string;
  description: string;
  image: string | null;
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    fetchProducts();
  }, [router]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/v1/products/");
      const data = await res.json();
      setProducts(data);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <p className="text-zinc-500 dark:text-zinc-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Products</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="mb-4 h-48 w-full rounded-lg object-cover"
              />
            )}
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {product.name}
            </h2>
            <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              ${product.price}
            </p>
            {product.description && (
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                {product.description}
              </p>
            )}
          </div>
        ))}
      </div>
      {products.length === 0 && (
        <p className="text-zinc-500 dark:text-zinc-400">No products available.</p>
      )}
    </div>
  );
}
