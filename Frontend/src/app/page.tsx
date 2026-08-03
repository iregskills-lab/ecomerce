"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Search,
  User,
  Menu,
  MapPin,
  Phone,
  Mail,
  Clock,
  ShoppingBag,
} from "lucide-react";

const CONTACT = {
  address: "123 Commerce Street, New York, NY 10001",
  phone: "+1 (212) 555-0134",
  email: "support@novacart.com",
  hours: "Mon – Sat, 9:00 AM – 7:00 PM",
};

export default function HomePage() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 antialiased">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 lg:px-8">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500 text-sm font-extrabold text-white">
              N
            </div>
            <span className="hidden text-xl font-extrabold tracking-tight sm:block">
              Nova<span className="text-primary-500">Cart</span>
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            <Link
              href="/"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-primary-600"
            >
              Home
            </Link>
            <Link
              href="/products"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-primary-600"
            >
              Products
            </Link>
            <Link
              href="#contact"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-primary-600"
            >
              Contact
            </Link>
          </nav>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/products?q=${encodeURIComponent(search.trim())}`);
            }}
            className="ml-auto hidden w-full max-w-md md:block"
          >
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 pl-4 pr-11 text-sm outline-none focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
              />
              <button className="absolute right-0 flex h-10 w-11 items-center justify-center rounded-full text-gray-400">
                <Search size={18} />
              </button>
            </div>
          </form>

          <Link
            href="/auth/login"
            className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-primary-600"
          >
            <User size={20} />
          </Link>
        </div>

        {menuOpen && (
          <div className="border-t border-gray-100 bg-white lg:hidden">
            <nav className="flex flex-col gap-1 p-4">
              <Link href="/" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700">
                Home
              </Link>
              <Link href="/products" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700">
                Products
              </Link>
              <Link href="#contact" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700">
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gray-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(249,115,22,0.15),transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(37,99,235,0.15),transparent_55%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center lg:px-8 lg:py-32">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Premium Products,
            <span className="block bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              simple shopping.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-gray-300">
            Browse our catalog and shop high-quality products with fast, reliable delivery.
          </p>
          <Link
            href="/products"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-primary-500 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-primary-500/30 transition-all hover:bg-primary-600"
          >
            Browse Products
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {/* Contact details */}
      <section id="contact" className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-500">Get in Touch</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">Contact Us</h2>
            <p className="mt-3 text-gray-500">
              Have a question, an order issue, or want to talk about a product? Reach out anytime.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <ContactCard icon={MapPin} title="Address" lines={[CONTACT.address]} />
            <ContactCard icon={Phone} title="Phone" lines={[CONTACT.phone, "Call or text"]} href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} />
            <ContactCard icon={Mail} title="Email" lines={[CONTACT.email]} href={`mailto:${CONTACT.email}`} />
            <ContactCard icon={Clock} title="Working Hours" lines={["Mon – Sat", "9:00 AM – 7:00 PM", CONTACT.hours]} />
          </div>
        </div>
      </section>

      {/* Starter CTA */}
      <section className="bg-gray-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-16 text-center lg:px-8">
          <ShoppingBag size={28} className="text-primary-500" />
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Ready to shop?</h2>
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-full bg-gray-900 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-gray-800"
          >
            Browse Products
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500 text-sm font-extrabold text-white">
                  N
                </div>
                <span className="text-xl font-extrabold text-white">
                  Nova<span className="text-primary-500">Cart</span>
                </span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed">
                Quality electronics and beauty products with fast, reliable delivery.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
              <ul className="mt-4 space-y-3">
                <li><Link href="/" className="text-sm transition-colors hover:text-primary-400">Home</Link></li>
                <li><Link href="/products" className="text-sm transition-colors hover:text-primary-400">Products</Link></li>
                <li><Link href="#contact" className="text-sm transition-colors hover:text-primary-400">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-primary-400" />{CONTACT.address}</li>
                <li className="flex items-center gap-2"><Phone size={15} className="shrink-0 text-primary-400" />{CONTACT.phone}</li>
                <li className="flex items-center gap-2"><Mail size={15} className="shrink-0 text-primary-400" />{CONTACT.email}</li>
                <li className="flex items-center gap-2"><Clock size={15} className="shrink-0 text-primary-400" />{CONTACT.hours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs">
            &copy; {new Date().getFullYear()} NovaCart. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function ContactCard({
  icon: Icon,
  title,
  lines,
  href,
}: {
  icon: typeof MapPin;
  title: string;
  lines: string[];
  href?: string;
}) {
  const body = (
    <>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon size={22} />
      </div>
      <h3 className="mt-4 text-lg font-bold text-gray-900">{title}</h3>
      {lines.map((line) => (
        <p key={line} className="mt-1 text-sm text-gray-500">{line}</p>
      ))}
    </>
  );

  return href ? (
    <a href={href} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
      {body}
    </a>
  ) : (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm">{body}</div>
  );
}