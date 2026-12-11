"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, HeartHandshake } from "lucide-react";

export function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/parenting-guides", label: "Parenting Guides" },
    { href: "/parenting-animations", label: "Learn with Animation" },
    { href: "/storybooks", label: "Storybooks" },
    { href: "/kids-learning", label: "Kids Learning" },
    { href: "/drawing", label: "Drawing" },
    { href: "/toy-guide", label: "Toy Guide" },
    { href: "/ai-parenting-assistant", label: "AI Assistant" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold text-editorial">
          <span className="w-9 h-9 rounded-xl bg-editorial text-ivory flex items-center justify-center">
            <HeartHandshake className="w-5 h-5 text-coral" />
          </span>
          LittleSteps
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-editorial">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-coral transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/auth/login"
            className="px-4 py-2 text-sm font-semibold text-editorial hover:text-coral transition-colors"
          >
            Login
          </Link>
          <Link
            href="/auth/signup"
            className="px-5 py-2.5 rounded-full bg-coral text-white text-sm font-semibold shadow-sm hover:opacity-95 transition"
          >
            Get Started
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 rounded-lg text-editorial"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-ivory border-b border-border px-4 py-4 space-y-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-1.5 text-sm font-medium text-editorial hover:text-coral"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-2 flex gap-3">
            <Link href="/auth/login" className="px-4 py-2 rounded-full border border-editorial text-sm font-semibold">
              Login
            </Link>
            <Link href="/auth/signup" className="px-4 py-2 rounded-full bg-coral text-white text-sm font-semibold">
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
