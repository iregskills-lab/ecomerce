"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingCart, Package, ArrowRight, ChevronRight, SlidersHorizontal, Star } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Category {
  id: number;
  name: string;
  slug: string;
}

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

function stockInfo(quantity: number) {
  if (quantity === 0) return { label: "Out of Stock", color: "bg-red-100 text-red-700" };
  if (quantity <= 5) return { label: "Only a few left", color: "bg-orange-100 text-orange-700" };
  return { label: "In Stock", color: "bg-emerald-100 text-emerald-700" };
}

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearchTerm(q);
    setIsLoggedIn(!!localStorage.getItem("access"));
  }, [searchParams]);

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "admin") {
      router.push("/admin");
      return;
    }
  }, [router]);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/products/`);
      const data = await res.json();
      setProducts(data);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/categories/`);
      const data = await res.json();
      setCategories(data);
    } catch {
      console.error("Failed to fetch categories");
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const filtered = products
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.category?.name ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category?.name === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price) - Number(b.price);
      if (sortBy === "price-high") return Number(b.price) - Number(a.price);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const activeCategory = categoryFilter !== "all" ? categoryFilter : null;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-16 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-500" />
        <p className="mt-4 text-gray-500">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      {/* Page header */}
      <section className="bg-gray-950">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">
          <nav className="flex items-center gap-1.5 text-sm text-gray-400">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight size={14} />
            <span className="text-white">Shop</span>
            {activeCategory && (
              <>
                <ChevronRight size={14} />
                <span className="text-primary-400">{activeCategory}</span>
              </>
            )}
          </nav>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {activeCategory ?? "All Products"}
          </h1>
          <p className="mt-3 max-w-xl text-gray-300">
            Explore our full catalog and find the perfect product for you.
          </p>

          <form onSubmit={submitSearch} className="mt-7 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, SKU, or category..."
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.06] pl-11 pr-4 text-sm text-white placeholder-gray-400 outline-none backdrop-blur focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sm text-gray-500">
              <SlidersHorizontal size={16} />
            </span>
            <p className="text-sm text-gray-600">
              <span className="font-bold text-gray-900">{filtered.length}</span> product
              {filtered.length !== 1 ? "s" : ""}
              {activeCategory && <> in <span className="font-semibold text-primary-600">{activeCategory}</span></>}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLoggedIn && (
              <Link
                href="/products/orders"
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
              >
                <ShoppingCart size={16} />
                My Orders
              </Link>
            )}
            <label className="flex items-center gap-2 text-sm text-gray-500">
              Sort by
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              >
                <option value="newest">Newest</option>
                <option value="name">Name A–Z</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category pills */}
        <div className="mb-8 overflow-x-auto scrollbar-thin">
          <div className="flex gap-2 pb-2">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                categoryFilter === "all"
                  ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 hover:ring-gray-300"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.name)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                  categoryFilter === cat.name
                    ? "bg-primary-500 text-white shadow-lg shadow-primary-500/25"
                    : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 hover:ring-gray-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid / empty state */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white p-16 text-center">
            <Package size={48} className="text-gray-300" />
            <p className="mt-4 text-base font-semibold text-gray-700">No products found</p>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
            <button
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("all");
                router.push("/products");
              }}
              className="mt-6 flex items-center gap-1.5 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
            >
              Clear Filters <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCardHome key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCardHome({ product }: { product: Product }) {
  const [imgOk, setImgOk] = useState(true);
  const stock = stockInfo(product.stock_quantity);
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-200">
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden">
        <div className="aspect-square bg-gray-50">
          {product.image && imgOk ? (
            <Image
              src={product.image}
              alt={product.name}
              width={400}
              height={400}
              onError={() => setImgOk(false)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <Package size={48} />
            </div>
          )}
        </div>
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${stock.color}`}>
          {stock.label}
        </span>
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center bg-primary-500 py-2.5 text-white transition-transform duration-300 group-hover:translate-y-0">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <ShoppingCart size={16} /> View Product
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            {product.category.name}
          </p>
        )}
        <Link href={`/products/${product.id}`}>
          <h3 className="mt-1 line-clamp-2 font-semibold leading-snug text-gray-900 transition-colors group-hover:text-primary-600">
            {product.name}
          </h3>
        </Link>
        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
            {product.description}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <p className="text-xl font-extrabold text-gray-900">${Number(product.price).toFixed(2)}</p>
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600">
            <Star size={12} className="fill-amber-400 text-amber-400" /> 4.9
          </span>
        </div>
      </div>
    </div>
  );
}