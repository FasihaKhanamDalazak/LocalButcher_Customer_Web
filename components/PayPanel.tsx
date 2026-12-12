"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { inr } from "@/lib/format";
import { useGet } from "@/lib/use-get";

type Session = { paymentSessionId: string; environment: "SANDBOX" | "PRODUCTION"; mock: boolean; freeOrder: boolean; alreadyPaid: boolean };
type Status = "paid" | "pending" | "failed";
const primary = "rounded bg-brand p-2 text-center text-white disabled:opacity-40";

export default function PayPanel({ orderId }: { orderId: string }) {
  const { loggedIn, clear } = useApp();
  const { data: order, error: loadError } = useGet<{ orderNumber: number; totalPaid: number }>(loggedIn ? `/orders/${orderId}` : undefined);
  const [status, setStatus] = useState<Status | "released">();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const base = `/customer/orders/${orderId}/payment`;

  async function run(action: () => Promise<Status | "released">) {
    setBusy(true);
    setError("");
    try {
      const next = await action();
      if (next === "paid") clear();
      setStatus(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Only the server decides whether it was paid.
  const verify = async () => (await api<{ status: Status }>(`${base}/confirm`, { method: "POST" })).status;

  async function pay(): Promise<Status> {
    const session = await api<Session>(`${base}/initiate`, { method: "POST" });
    if (session.freeOrder || session.alreadyPaid) return "paid";
    if (!session.mock) {
      const { load } = await import("@cashfreepayments/cashfree-js");
      const cashfree = await load({ mode: session.environment === "PRODUCTION" ? "production" : "sandbox" });
      if (!cashfree) throw new Error("Couldn't open the payment window. Please try again.");
      await cashfree.checkout({ paymentSessionId: session.paymentSessionId, redirectTarget: "_modal" });
    }
    return verify();
  }

  const cancel = async () => {
    const res = await api<{ status: "released" | "paid" | "pending" | "not_open" }>(`${base}/abandon`, { method: "POST" });
    return res.status === "paid" || res.status === "pending" ? res.status : "released";
  };

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to pay for your order.</p>;
  if (loadError) return <p role="alert" className="text-brand">{loadError}</p>;
  if (!order) return <p>Loading…</p>;

  return (
    <>
      <h1 className="text-xl font-bold">Order #{order.orderNumber}</h1>
      {status === "paid" ? (
        <>
          <p role="status">Payment received. Your order is placed.</p>
          <Link href={`/orders/${orderId}`} className={primary}>Track your order</Link>
        </>
      ) : status === "released" ? (
        <>
          <p role="status">Payment cancelled. Your cart is still here.</p>
          <Link href="/cart" className={primary}>Back to cart</Link>
        </>
      ) : (
        <>
          <p>To pay: <b>{inr(order.totalPaid)}</b></p>
          {status === "pending" && <p role="status">Payment not confirmed yet. If money left your account, check again before paying.</p>}
          {status === "failed" && <p role="status" className="text-brand">Payment failed.</p>}
          {error && <p role="alert" className="text-sm text-brand">{error}</p>}
          <button className={primary} disabled={busy} onClick={() => run(pay)}>{busy ? "Please wait…" : "Pay now"}</button>
          {status && <button className="rounded border border-line p-2" disabled={busy} onClick={() => run(verify)}>Check payment status</button>}
          <button className="text-sm underline" disabled={busy} onClick={() => run(cancel)}>Cancel payment</button>
        </>
      )}
    </>
  );
}
