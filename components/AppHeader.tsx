"use client";

import Link from "next/link";
import { useApp } from "@/lib/app-state";

const links = [
  ["/shops", "Shops"],
  ["/orders", "Orders"],
  ["/account", "Account"],
  ["/support", "Support"],
];

export default function AppHeader() {
  const { lines, loggedIn } = useApp();
  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-line bg-white px-4 py-3">
      <Link href="/" className="font-bold text-brand">LocalButcher</Link>
      <nav className="flex flex-1 flex-wrap gap-4 text-sm">
        {links.map(([href, label]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      <Link href="/cart" className="text-sm">Cart ({lines.length})</Link>
      {!loggedIn && <Link href="/login" className="rounded bg-brand px-3 py-1 text-sm text-white">Login</Link>}
    </header>
  );
}
