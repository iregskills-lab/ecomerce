"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Pencil, Trash2, ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    category?: { id: number; name: string; slug: string } | null;
    price: string;
    sku?: string;
    stock_quantity?: number;
    rating?: number;
    image?: string | null;
    created_at?: string;
  };
  onView?: (id: number) => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
  showActions?: boolean;
}

function getStockBadge(quantity: number | undefined) {
  if (quantity === undefined || quantity === null) return null;
  if (quantity === 0) return { label: "Out of Stock", class: "bg-red-100 text-red-700" };
  if (quantity <= 5) return { label: "Low Stock", class: "bg-orange-100 text-orange-700" };
  return { label: "In Stock", class: "bg-emerald-100 text-emerald-700" };
}

export default function ProductCard({ product, onView, onEdit, onDelete, showActions }: ProductCardProps) {
  const badge = getStockBadge(product.stock_quantity);
  const showActionButtons = (onView || onEdit || onDelete) && showActions;

  return (
    <div className="group flex w-full flex-col rounded-xl bg-white shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden rounded-t-xl">
        <div className="h-[220px] bg-gray-50">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              width={300}
              height={220}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        {badge && (
          <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-medium shadow-sm ${badge.class}`}>
            {badge.label}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link href={`/products/${product.id}`} className="flex-1 space-y-1">
          {product.category && (
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
              {product.category.name}
            </p>
          )}
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-gray-900 transition-colors group-hover:text-primary-600">
            {product.name}
          </h3>
          <p className="text-lg font-bold text-emerald-600">${product.price}</p>
        </Link>

        {showActionButtons && (
          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
            {onView && (
              <button onClick={() => onView(product.id)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-secondary-200 hover:bg-secondary-50 hover:text-secondary-600">
                <Eye size={14} /> View
              </button>
            )}
            {onEdit && (
              <button onClick={() => onEdit(product.id)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600">
                <Pencil size={14} /> Edit
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(product.id)} className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}