"use client";

import Link from "next/link";
import { useApp } from "@/lib/app-state";

export default function HeroCtas() {
  const { loggedIn } = useApp();
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Link href="/shops" className="btn px-8 py-3.5 text-lg">Explore now</Link>
      <Link href={loggedIn ? "/orders" : "/login"} className="inline-flex items-center rounded-full border border-cream/60 px-8 py-3.5 text-lg font-bold text-cream transition-colors hover:bg-cream/10">
        {loggedIn ? "Your orders" : "Log in"}
      </Link>
    </div>
  );
}
