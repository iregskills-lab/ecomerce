"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import ProductCard from "@/components/ProductCard";
import Image from "next/image";
import {
  Plus,
  Search,
  Grid3X3,
  List,
  Eye,
  Pencil,
  Trash2,
  Package,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Product {
  id: number;
  name: string;
  category: Category | null;
  price: string;
  sku: string;
  stock_quantity: number;
  description: string;
  image: string | null;
  created_at: string;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [sku, setSku] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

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
    const role = localStorage.getItem("role");
    if (role !== "admin") {
      router.push("/products");
      return;
    }
    fetchProducts();
    fetchCategories();
  }, [router, fetchProducts, fetchCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    if (categoryId) formData.append("category", categoryId);
    formData.append("price", price);
    formData.append("sku", sku);
    formData.append("stock_quantity", stockQuantity);
    formData.append("description", description);
    if (image) formData.append("image", image);

    if (editingId) {
      await fetchWithAuth(`${API_BASE_URL}/api/v1/products/${editingId}/`, {
        method: "PUT",
        body: formData,
      });
      setEditingId(null);
    } else {
      await fetchWithAuth(`${API_BASE_URL}/api/v1/products/create/`, {
        method: "POST",
        body: formData,
      });
    }

    resetForm();
    fetchProducts();
  };

  const handleEdit = (id: number) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setEditingId(product.id);
    setName(product.name);
    setCategoryId(String(product.category?.id ?? ""));
    setPrice(product.price);
    setSku(product.sku);
    setStockQuantity(String(product.stock_quantity));
    setDescription(product.description);
    setImage(null);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    await fetchWithAuth(`${API_BASE_URL}/api/v1/products/${id}/`, {
      method: "DELETE",
    });
    fetchProducts();
  };

  const handleView = (id: number) => {
    alert(`View product ${id}`);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategoryId("");
    setPrice("");
    setSku("");
    setStockQuantity("");
    setDescription("");
    setImage(null);
    setShowForm(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">
            Showing {filtered.length} products
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600 active:scale-95"
        >
          <Plus size={18} />
          {showForm ? "Close Form" : "Add Product"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              placeholder="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            >
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <input
              type="text"
              placeholder="SKU (optional)"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <input
              type="number"
              placeholder="Stock quantity"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <textarea
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                rows={3}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              className="rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-95"
            >
              {editingId ? "Update Product" : "Create Product"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-4 text-sm text-gray-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        >
          <option value="newest">Newest</option>
          <option value="name">Name</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>

        <div className="flex rounded-lg border border-gray-200">
          <button
            onClick={() => setViewMode("grid")}
            className={`rounded-l-lg p-2.5 transition-colors ${
              viewMode === "grid"
                ? "bg-primary-50 text-primary-600"
                : "text-gray-400 hover:bg-gray-50"
            }`}
          >
            <Grid3X3 size={18} />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`rounded-r-lg p-2.5 transition-colors ${
              viewMode === "list"
                ? "bg-primary-50 text-primary-600"
                : "text-gray-400 hover:bg-gray-50"
            }`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <div key={product.id} className="grid grid-rows-[1fr_auto] gap-3">
              <ProductCard
                product={product}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                showActions
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-300">
                    <Package size={24} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="truncate text-sm font-semibold text-gray-900">
                  {product.name}
                </h3>
                <p className="text-xs text-gray-500">
                  {product.category?.name ?? "Uncategorized"} &middot; SKU: {product.sku}
                </p>
              </div>
              <p className="text-sm font-bold text-emerald-600">
                ${product.price}
              </p>
              <div className="flex gap-1.5">
                <button
                  onClick={() => handleView(product.id)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-secondary-200 hover:bg-secondary-50 hover:text-secondary-600"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => handleEdit(product.id)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 p-12">
          <Package size={48} className="text-gray-300" />
          <p className="mt-4 text-sm font-medium text-gray-500">No products found</p>
          <p className="text-xs text-gray-400">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
