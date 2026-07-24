"use client";

import Image from "next/image";
import { Eye, Pencil, Trash2 } from "lucide-react";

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
}

const Stars = ({ rating = 0 }: { rating?: number }) => {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: full }, (_, i) => (
        <svg key={`full-${i}`} className="h-3.5 w-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      {hasHalf && (
        <svg className="h-3.5 w-3.5 text-amber-400" viewBox="0 0 20 20">
          <defs>
            <linearGradient id="halfStar">
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="#d1d5db" />
            </linearGradient>
          </defs>
          <path fill="url(#halfStar)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      )}
      {Array.from({ length: empty }, (_, i) => (
        <svg key={`empty-${i}`} className="h-3.5 w-3.5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

function getStockBadge(quantity: number | undefined) {
  if (quantity === undefined || quantity === null) return null;
  if (quantity === 0) return { label: "Out of Stock", class: "bg-red-100 text-red-700" };
  if (quantity <= 5) return { label: "Low Stock", class: "bg-orange-100 text-orange-700" };
  return { label: "In Stock", class: "bg-emerald-100 text-emerald-700" };
}

export default function ProductCard({ product, onView, onEdit, onDelete }: ProductCardProps) {
  const badge = getStockBadge(product.stock_quantity);

  return (
    <div className="group flex w-full flex-col rounded-xl bg-white shadow-md ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="h-[240px] shrink-0 overflow-hidden rounded-t-xl bg-gray-50">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            width={300}
            height={240}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex-1 space-y-1.5">
          {product.category && (
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              {product.category.name}
            </p>
          )}

          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900">
            {product.name}
          </h3>

          <p className="text-xl font-bold text-emerald-600">
            ${product.price}
          </p>

          {badge && (
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.class}`}>
              {badge.label}
            </span>
          )}

          {product.rating !== undefined && (
            <Stars rating={product.rating} />
          )}

          {product.sku && (
            <p className="text-xs text-gray-400">SKU: {product.sku}</p>
          )}
        </div>

        {(onView || onEdit || onDelete) && (
          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
            {onView && (
              <button
                onClick={() => onView(product.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-secondary-200 hover:bg-secondary-50 hover:text-secondary-600"
              >
                <Eye size={14} />
                View
              </button>
            )}
            {onEdit && (
              <button
                onClick={() => onEdit(product.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-primary-200 hover:bg-primary-50 hover:text-primary-600"
              >
                <Pencil size={14} />
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(product.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={14} />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
