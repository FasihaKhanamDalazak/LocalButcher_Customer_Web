"use client";

import Link from "next/link";
import Bill from "@/components/Bill";
import { useApp } from "@/lib/app-state";
import { lineTotal } from "@/lib/cart";
import { inr } from "@/lib/format";

export default function Cart() {
  const { lines, setQuantity, loggedIn } = useApp();

  if (!lines.length)
    return (
      <div className="flex flex-col items-start gap-3 py-10">
        <h1 className="page-title">Your cart is empty</h1>
        <p className="text-muted">Pick a butcher and add the cuts you want.</p>
        <Link href="/shops" className="btn">Browse shops</Link>
      </div>
    );

  return (
    <div className="wide grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 lg:max-w-none">
      <h1 className="page-title">Your cart</h1>
      <ul className="stagger panel">
        {lines.map((l, i) => (
          <li key={`${l.productId}-${l.grams}`} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-bold">{l.name}</p>
              <p className="text-sm text-muted">{l.unitType === "weight" ? `${l.grams >= 1000 ? `${l.grams / 1000} kg` : `${l.grams} g`} each` : `per ${l.unitType}`}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="stepper" role="group" aria-label={`${l.name} quantity`}>
                <button aria-label={`Remove one ${l.name}`} onClick={() => setQuantity(i, l.qty - 1)}>−</button>
                <span aria-live="polite">{l.qty}</span>
                <button aria-label={`Add one more ${l.name}`} onClick={() => setQuantity(i, l.qty + 1)}>+</button>
              </div>
              <p className="w-16 text-right font-extrabold tabular-nums">{inr(lineTotal(l))}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link href={`/shop/${lines[0].shopId}`} className="text-sm font-semibold text-brand hover:underline">Add more items</Link>
      </div>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 lg:sticky lg:top-20 lg:max-w-none">
      <Bill />
      <Link href={loggedIn ? "/checkout" : "/login"} className="btn py-3.5 text-lg">
        {loggedIn ? "Go to checkout" : "Log in to checkout"}
      </Link>
      </div>
    </div>
  );
}
