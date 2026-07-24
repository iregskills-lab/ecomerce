"use client";

import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
} from "lucide-react";

interface StatCard {
  title: string;
  value: string;
  change: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

const stats: StatCard[] = [
  {
    title: "Total Products",
    value: "1,245",
    change: "+12% from last month",
    icon: Package,
    color: "text-secondary-600",
    bg: "bg-secondary-50",
  },
  {
    title: "Total Orders",
    value: "384",
    change: "+8% from last month",
    icon: ShoppingCart,
    color: "text-primary-600",
    bg: "bg-primary-50",
  },
  {
    title: "Revenue",
    value: "$47,890",
    change: "+23% from last month",
    icon: DollarSign,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Low Stock Items",
    value: "12",
    change: "Needs attention",
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

export default function DashboardCards() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="group rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className={`rounded-lg ${card.bg} p-3`}>
                <Icon size={22} className={card.color} />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm font-medium text-gray-600">{card.title}</p>
            <p className="mt-1 text-xs text-gray-400">{card.change}</p>
          </div>
        );
      })}
    </div>
  );
}
