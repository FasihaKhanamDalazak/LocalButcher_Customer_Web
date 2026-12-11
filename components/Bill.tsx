"use client";

import { useApp } from "@/lib/app-state";
import { lineTotal } from "@/lib/cart";
import { inr } from "@/lib/format";

export default function Bill() {
  const { lines } = useApp();
  return (
    <div className="rounded border border-line bg-white p-3 text-sm">
      <div className="flex justify-between font-bold"><span>Items</span><span>{inr(lines.reduce((s, l) => s + lineTotal(l), 0))}</span></div>
      <p className="text-muted">Delivery, taxes and discounts are added at checkout.</p>
    </div>
  );
}
