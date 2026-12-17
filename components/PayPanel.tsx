"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { inr } from "@/lib/format";
import { useGet } from "@/lib/use-get";

type Session = { paymentSessionId: string; environment: "SANDBOX" | "PRODUCTION"; mock: boolean; freeOrder: boolean; alreadyPaid: boolean };
type Status = "paid" | "pending" | "failed";
const primary = "btn py-3.5 text-lg";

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

  if (!loggedIn) return <div className="flex flex-col items-start gap-3 py-10"><h1 className="page-title">Log in to pay for your order</h1><Link href="/login" className="btn">Log in</Link></div>;
  if (loadError) return <p role="alert" className="notice">{loadError}</p>;
  if (!order) return <div role="status" aria-label="Loading order" className="h-48 animate-pulse rounded-xl bg-chip" />;

  return (
    <>
      <div className={`rounded-t-3xl rounded-b-lg p-6 pt-12 text-cream ${status === "paid" ? "bg-[#2E7D32]" : status === "released" ? "shutter" : "bg-brand"}`}>
        <h1 className="text-3xl font-extrabold tracking-tight">{status === "paid" ? "Order placed" : status === "released" ? "Payment cancelled" : `Pay for order #${order.orderNumber}`}</h1>
        <p className="mt-1 text-cream/85">{status === "paid" ? `Order #${order.orderNumber}` : `To pay ${inr(order.totalPaid)}`}</p>
      </div>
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
          
          {status === "pending" && <p role="status" className="notice">Payment not confirmed yet. If money left your account, check again before paying.</p>}
          {status === "failed" && <p role="status" className="notice">Payment failed. You can try again.</p>}
          {error && <p role="alert" className="notice">{error}</p>}
          <button className={primary} disabled={busy} onClick={() => run(pay)}>{busy ? "Please wait…" : "Pay now"}</button>
          {status && <button className="btn-ghost" disabled={busy} onClick={() => run(verify)}>Check payment status</button>}
          <button className="text-sm font-semibold text-muted underline" disabled={busy} onClick={() => run(cancel)}>Cancel payment</button>
        </>
      )}
    </>
  );
}
