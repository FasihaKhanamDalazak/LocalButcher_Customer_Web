"use client";

import { useApp } from "@/lib/app-state";
import { inr, priceFor, products } from "@/lib/mock";

export const DELIVERY_FEE = 30; // fake; real value comes from /charges

export function useBill(discount: number) {
  const { lines } = useApp();
  const items = lines.reduce((s, l) => s + priceFor(products.find((p) => p.id === l.productId)!, l.grams), 0);
  const fee = lines.length ? DELIVERY_FEE : 0;
  return { items, fee, discount, total: Math.max(0, items + fee - discount) };
}

export default function Bill({ bill }: { bill: ReturnType<typeof useBill> }) {
  const row = (k: string, v: string) => (
    <div className="flex justify-between"><span>{k}</span><span>{v}</span></div>
  );
  return (
    <div className="flex flex-col gap-1 rounded border border-line bg-white p-3 text-sm">
      {row("Items", inr(bill.items))}
      {row("Delivery", inr(bill.fee))}
      {bill.discount > 0 && row("Coupon", `-${inr(bill.discount)}`)}
      <div className="flex justify-between border-t border-line pt-1 font-bold"><span>Total</span><span>{inr(bill.total)}</span></div>
    </div>
  );
}
