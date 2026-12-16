"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/app-state";

const links = [
  ["/shops", "Shops"],
  ["/orders", "Orders"],
  ["/account", "Account"],
  ["/support", "Support"],
];

const current = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export default function AppHeader() {
  const path = usePathname();
  const { lines, loggedIn } = useApp();
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const cart = (
    <Link href="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`} className="relative rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-chip">
      Cart
      {count > 0 && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-xs text-white">{count}</span>}
    </Link>
  );
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-brand">LocalButcher</Link>
          <nav aria-label="Main" className="hidden flex-1 gap-6 text-sm md:flex">
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(path, href) ? "page" : undefined}
                className="text-ink/80 transition-colors hover:text-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand">{label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {cart}
            {!loggedIn && <Link href="/login" className="btn px-4! py-2! text-sm">Login</Link>}
          </div>
        </div>
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-cream/95 backdrop-blur md:hidden">
        {links.map(([href, label]) => (
          <Link key={href} href={href} aria-current={current(path, href) ? "page" : undefined}
            className="flex-1 py-3 text-center text-xs text-ink/70 aria-[current=page]:font-semibold aria-[current=page]:text-brand">{label}</Link>
        ))}
      </nav>
    </>
  );
}
