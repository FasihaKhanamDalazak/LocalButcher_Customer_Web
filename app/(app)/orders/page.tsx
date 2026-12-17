"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { inr } from "@/lib/format";
import { needsPayment, orderNo, statusLabel, type Order } from "@/lib/orders";
import { useGet } from "@/lib/use-get";

export default function Orders() {
  const { loggedIn } = useApp();
  const [from, setFrom] = useState(""); // empty = the backend's default, the current week
  const { data, error } = useGet<{ items: Order[] }>(loggedIn ? `/orders?limit=50${from && `&from=${from}`}` : undefined);

  function showOlder() {
    const d = new Date(Date.now() - 90 * 86_400_000); // the backend caps this at 3 months
    setFrom(d.toISOString().slice(0, 10));
  }

  if (!loggedIn) return <div className="flex flex-col items-start gap-3 py-10"><h1 className="page-title">Log in to see your orders</h1><Link href="/login" className="btn">Log in</Link></div>;

  return (
    <>
      <h1 className="page-title">Your orders</h1>
      {error && <p role="alert" className="notice">{error}</p>}
      {!data && !error && <div role="status" aria-label="Loading orders" className="h-32 animate-pulse rounded-xl bg-chip" />}
      {data?.items.length === 0 && (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="text-muted">No orders {from ? "in the last 3 months" : "this week"}.</p>
          <Link href="/shops" className="btn">Browse shops</Link>
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {data?.items.map((o) => (
          <li key={o.id}>
            <Link href={needsPayment(o) ? `/pay/${o.id}` : `/orders/${o.id}`} className="flex justify-between gap-4 rounded-xl border border-line border-l-8 border-l-brand bg-white px-5 py-4 transition-colors hover:bg-chip">
              <span className="min-w-0">
                <b className="block truncate">{o.shop?.name}</b>
                <span className="text-sm text-muted">{orderNo(o.orderNumber)}</span>
                <span className="mt-1 block truncate text-sm text-muted">{o.items.map((i) => `${i.productName} × ${i.qty}`).join(", ")}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-lg font-extrabold tabular-nums">{inr(o.totalPaid)}</span>
                <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${needsPayment(o) ? "bg-brand text-white" : "bg-chip text-walnut"}`}>{needsPayment(o) ? "Payment pending" : statusLabel(o.status)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!from && data && <button className="self-start text-sm font-semibold text-brand hover:underline" onClick={showOlder}>Show older orders</button>}
    </>
  );
}
