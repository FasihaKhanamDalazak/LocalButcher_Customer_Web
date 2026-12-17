"use client";

import { useApp } from "@/lib/app-state";
import { lineTotal } from "@/lib/cart";
import { inr } from "@/lib/format";

export default function Bill() {
  const { lines } = useApp();
  return (
    <div className="rounded-xl bg-wood px-5 py-4 text-cream">
      <p className="flex justify-between text-lg font-extrabold"><span>Items</span><span className="tabular-nums">{inr(lines.reduce((s, l) => s + lineTotal(l), 0))}</span></p>
      <p className="mt-1 text-sm text-cream/70">Delivery, taxes and discounts are added at checkout.</p>
    </div>
  );
}
