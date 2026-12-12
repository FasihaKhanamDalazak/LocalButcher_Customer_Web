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

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to see your orders.</p>;

  return (
    <>
      <h1 className="text-xl font-bold">Your orders</h1>
      {error && <p role="alert" className="text-brand">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      {data?.items.length === 0 && <p>No orders {from ? "in the last 3 months" : "this week"}.</p>}
      {data?.items.map((o) => (
        <Link key={o.id} href={needsPayment(o) ? `/pay/${o.id}` : `/orders/${o.id}`}
          className="flex justify-between gap-3 rounded border border-line bg-white p-3">
          <span>
            <b>{o.shop?.name}</b> <span className="text-sm text-muted">{orderNo(o.orderNumber)}</span><br />
            <span className="text-sm text-muted">{o.items.map((i) => `${i.productName} × ${i.qty}`).join(", ")}</span>
          </span>
          <span className="text-right">
            <span className="rounded-full bg-chip px-2 py-0.5 text-xs">{needsPayment(o) ? "Payment pending" : statusLabel(o.status)}</span>
            <br />{inr(o.totalPaid)}
          </span>
        </Link>
      ))}
      {!from && data && <button className="text-sm underline" onClick={showOlder}>Show older orders</button>}
    </>
  );
}
