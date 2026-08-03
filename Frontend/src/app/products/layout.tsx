"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, User, LogOut, ShoppingCart, Package, MessageCircle, ChevronDown } from "lucide-react";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access"));
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/products");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center gap-4 px-4 lg:px-8">
          <Link href="/products" className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white text-sm font-bold">
              N
            </div>
            <span className="text-lg font-bold text-gray-900">NovaCart</span>
          </Link>

          <form onSubmit={handleSearch} className="mx-auto hidden w-full max-w-xl md:block">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-lg border border-gray-300 bg-gray-50 pl-4 pr-12 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
              />
              <button type="submit" className="absolute right-0 flex h-10 w-10 items-center justify-center rounded-r-lg bg-primary-500 text-white transition-colors hover:bg-primary-600">
                <Search size={17} />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/products"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 sm:block"
            >
              Products
            </Link>

            <button className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-600">
              <ShoppingCart size={20} />
            </button>

            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 rounded-lg p-1.5 pr-2.5 transition-colors hover:bg-gray-100"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-500 text-white text-sm font-semibold">
                    U
                  </div>
                  <ChevronDown size={14} className="text-gray-400" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                    <Link
                      href="/products/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <Package size={16} />
                      My Dashboard
                    </Link>
                    <Link
                      href="/products/orders"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <ShoppingCart size={16} />
                      My Orders
                    </Link>
                    <Link
                      href="/products/messages"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <MessageCircle size={16} />
                      My Messages
                    </Link>
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Log In
                </Link>
                <Link
                  href="/auth/register"
                  className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white text-sm font-bold">N</div>
                <span className="text-lg font-bold text-gray-900">NovaCart</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">
                Your one-stop shop for quality products at great prices. Fast shipping and easy returns.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900">Shop</h4>
              <ul className="mt-3 space-y-2">
                <li><Link href="/products" className="text-sm text-gray-500 transition-colors hover:text-primary-600">All Products</Link></li>
                <li><Link href="/products" className="text-sm text-gray-500 transition-colors hover:text-primary-600">Categories</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900">Support</h4>
              <ul className="mt-3 space-y-2">
                <li><span className="text-sm text-gray-500">Help Center</span></li>
                <li><span className="text-sm text-gray-500">Shipping Info</span></li>
                <li><span className="text-sm text-gray-500">Returns</span></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900">Account</h4>
              <ul className="mt-3 space-y-2">
                <li><Link href="/auth/login" className="text-sm text-gray-500 transition-colors hover:text-primary-600">Sign In</Link></li>
                <li><Link href="/auth/register" className="text-sm text-gray-500 transition-colors hover:text-primary-600">Create Account</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
            &copy; {new Date().getFullYear()} NovaCart. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}