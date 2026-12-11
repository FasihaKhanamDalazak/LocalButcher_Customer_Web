"use client";

import Link from "next/link";
import Bill from "@/components/Bill";
import { useApp } from "@/lib/app-state";
import { lineTotal } from "@/lib/cart";
import { inr } from "@/lib/format";

export default function Cart() {
  const { lines, setQuantity, loggedIn } = useApp();

  if (!lines.length) return <><h1 className="text-xl font-bold">Cart</h1><p>Your cart is empty. <Link href="/shops" className="text-brand">Browse shops</Link></p></>;

  return (
    <>
      <h1 className="text-xl font-bold">Cart</h1>
      {lines.map((l, i) => (
        <div key={`${l.productId}-${l.grams}`} className="flex items-center justify-between gap-3 rounded border border-line bg-white p-3">
          <span>{l.name}{l.unitType === "weight" && ` · ${l.grams} g`}<br /><span className="text-sm text-muted">{inr(lineTotal(l))}</span></span>
          <span className="flex items-center gap-3">
            <button className="rounded border border-line px-3" aria-label={`Remove one ${l.name}`} onClick={() => setQuantity(i, l.qty - 1)}>−</button>
            {l.qty}
            <button className="rounded border border-line px-3" aria-label={`Add one ${l.name}`} onClick={() => setQuantity(i, l.qty + 1)}>+</button>
          </span>
        </div>
      ))}
      <Link href={`/shop/${lines[0].shopId}`} className="text-sm text-brand">+ Add more items</Link>
      <Bill />
      <Link href={loggedIn ? "/checkout" : "/login"} className="rounded bg-brand p-2 text-center text-white">
        {loggedIn ? "Checkout" : "Login to checkout"}
      </Link>
    </>
  );
}
