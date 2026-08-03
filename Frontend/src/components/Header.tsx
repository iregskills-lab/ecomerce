"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  MessageCircle,
  Settings,
  ChevronDown,
  LogOut,
  User,
  LayoutDashboard,
  Menu,
} from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/auth/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-[70px] shrink-0 items-center gap-4 border-b border-gray-200 bg-white px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
      >
        <Menu size={22} />
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white text-sm font-bold">
          N
        </div>
        <span className="text-lg font-bold text-gray-900">NovaCart</span>
      </div>

      <div className="mx-auto hidden w-full max-w-2xl md:block">
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, SKU, categories..."
            className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-4 pr-14 text-sm text-gray-900 placeholder-gray-400 shadow-sm outline-none transition-all focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
          <button className="absolute right-0 flex h-11 w-11 items-center justify-center rounded-r-lg bg-primary-500 text-white transition-colors hover:bg-primary-600">
            <Search size={18} />
          </button>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-600">
          <Bell size={20} />
        </button>
        <button
          onClick={() => router.push("/admin/messages")}
          className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-600"
        >
          <MessageCircle size={20} />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-lg p-1.5 pr-3 transition-colors hover:bg-gray-100"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-500 text-white text-sm font-semibold">
              A
            </div>
            <span className="hidden text-sm font-medium text-gray-700 md:inline">
              Admin
            </span>
            <ChevronDown size={16} className="hidden text-gray-400 md:inline" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
              <Link
                href="/admin"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <Link
                href="#"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
              >
                <User size={16} />
                My Account
              </Link>
              <Link
                href="#"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
              >
                <Settings size={16} />
                Settings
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
      </div>
    </header>
  );
}
