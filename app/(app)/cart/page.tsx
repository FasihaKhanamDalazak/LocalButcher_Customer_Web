"use client";

import Link from "next/link";
import { useState } from "react";
import Bill, { useBill } from "@/components/Bill";
import { useApp } from "@/lib/app-state";
import { coupons, inr, priceFor, products } from "@/lib/mock";

export default function Cart() {
  const { lines, remove, loggedIn } = useApp();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const bill = useBill(coupons[applied] ?? 0);

  if (!lines.length) return <><h1 className="text-xl font-bold">Cart</h1><p>Your cart is empty. <Link href="/shops" className="text-brand">Browse shops</Link></p></>;

  return (
    <>
      <h1 className="text-xl font-bold">Cart</h1>
      {lines.map((l, i) => {
        const p = products.find((x) => x.id === l.productId)!;
        return (
          <div key={i} className="flex items-center justify-between rounded border border-line bg-white p-3">
            <span>{p.name} · {l.grams} g</span>
            <span>{inr(priceFor(p, l.grams))} <button className="ml-2 text-sm text-brand" onClick={() => remove(i)}>Remove</button></span>
          </div>
        );
      })}
      <div className="flex gap-2">
        <input className="flex-1 rounded border border-line p-2" placeholder="Coupon code" value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className="rounded border border-line px-3" onClick={() => setApplied(code in coupons ? code : "")}>Apply</button>
      </div>
      {code && applied !== code && <p className="text-sm text-muted">Try FRESH50 or WELCOME100, then press Apply.</p>}
      <Bill bill={bill} />
      <Link href={loggedIn ? "/checkout" : "/login"} className="rounded bg-brand p-2 text-center text-white">
        {loggedIn ? "Checkout" : "Login to checkout"}
      </Link>
    </>
  );
}
