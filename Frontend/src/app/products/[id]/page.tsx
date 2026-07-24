"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { Package, Minus, Plus, ArrowLeft, ShoppingCart, User } from "lucide-react";

interface Product {
  id: number;
  name: string;
  category: { id: number; name: string; slug: string } | null;
  price: string;
  sku: string;
  stock_quantity: number;
  description: string;
  image: string | null;
  created_at: string;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access"));
    fetch(`http://127.0.0.1:8000/api/v1/products/`)
      .then((r) => r.json())
      .then((data: Product[]) => {
        const p = data.find((x) => x.id === Number(id));
        if (p) setProduct(p);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, router]);

  const handlePlaceOrder = async () => {
    setError("");
    setOrdering(true);
    try {
      const res = await fetchWithAuth(
        "http://127.0.0.1:8000/api/v1/orders/create/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: [{ product_id: Number(id), quantity }],
          }),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Failed to place order");
        return;
      }
      const data = await res.json();
      setOrderSuccess(data.id);
    } catch {
      setError("Failed to place order. Are you logged in?");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <p className="text-gray-500">Product not found.</p>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="mx-auto max-w-lg rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <ShoppingCart size={32} />
          </div>
          <h2 className="mt-4 text-xl font-bold text-emerald-900">Order Placed!</h2>
          <p className="mt-2 text-sm text-emerald-700">
            Order #{orderSuccess} — ${(Number(product.price) * quantity).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-emerald-600">
            {quantity}x {product.name}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => router.push("/products/orders")}
              className="rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600"
            >
              View My Orders
            </button>
            <button
              onClick={() => router.push("/products")}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-700"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-gray-100">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              width={600}
              height={480}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-[400px] items-center justify-center text-gray-300">
              <Package size={80} />
            </div>
          )}
        </div>

        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
            {product.category?.name ?? "Uncategorized"}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 lg:text-3xl">
            {product.name}
          </h1>

          <p className="mt-4 text-3xl font-bold text-emerald-600">
            ${product.price}
          </p>

          {product.description && (
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              {product.description}
            </p>
          )}

          <div className="mt-6 space-y-2 text-sm text-gray-500">
            {product.sku && <p>SKU: {product.sku}</p>}
            <p>
              Stock:{" "}
              <span
                className={
                  product.stock_quantity === 0
                    ? "font-medium text-red-600"
                    : product.stock_quantity <= 5
                    ? "font-medium text-orange-600"
                    : "font-medium text-emerald-600"
                }
              >
                {product.stock_quantity === 0
                  ? "Out of Stock"
                  : `${product.stock_quantity} available`}
              </span>
            </p>
          </div>

          {isLoggedIn ? (
            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900">Place Order</h3>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center rounded-lg border border-gray-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex h-10 w-10 items-center justify-center text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="flex h-10 w-12 items-center justify-center text-sm font-medium text-gray-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex h-10 w-10 items-center justify-center text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <p className="text-sm text-gray-500">
                  Total:{" "}
                  <span className="font-semibold text-gray-900">
                    ${(Number(product.price) * quantity).toFixed(2)}
                  </span>
                </p>
              </div>

              {error && (
                <p className="mt-3 text-sm text-red-600">{error}</p>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={ordering || product.stock_quantity === 0}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {ordering ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-6 shadow-sm text-center">
              <User size={32} className="mx-auto text-gray-300" />
              <h3 className="mt-3 text-sm font-semibold text-gray-900">
                Sign in to place an order
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Create an account or sign in to purchase this product.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link
                  href="/auth/login"
                  className="rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Create Account
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}