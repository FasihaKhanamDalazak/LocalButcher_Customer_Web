"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { clock, inr } from "@/lib/format";
import { canCancel, isOpen, needsPayment, orderNo, STEPS, statusLabel, weightLabel, type Order } from "@/lib/orders";
import { useGet } from "@/lib/use-get";

export default function OrderView({ id }: { id: string }) {
  const { data: o, error, reload } = useGet<Order>(`/orders/${id}`, 15_000); // refreshes while the page is open
  const { data: photo } = useGet<{ photo: { url: string } | null }>(o?.status === "Delivered" ? `/orders/${id}/delivery-photo` : undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stars, setStars] = useState(0);

  if (error) return <p role="alert" className="text-brand">{error}</p>;
  if (!o) return <p>Loading…</p>;

  async function act(request: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMessage("");
    try {
      await request();
      setMessage(done);
      reload();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const step = STEPS.indexOf(o.status);
  const fees: [string, number | null, string?][] = [
    ["Items", o.itemsTotal],
    ["Delivery", o.deliveryFee],
    ["Handling", o.handlingFee],
    ["GST", o.gstAmount],
    ["Coupon", o.couponDiscount, "−"],
    ["LB Wallet", o.referralWalletDiscount, "−"],
    ["Refund balance", o.refundWalletDiscount, "−"],
  ];

  return (
    <>
      <h1 className="text-xl font-bold">Order {orderNo(o.orderNumber)}</h1>
      <p className="text-sm text-muted">
        {o.shop?.name}{o.slot && ` · ${clock(o.slot.startTime)} – ${clock(o.slot.endTime)}`} · {o.orderDate}
      </p>

      {needsPayment(o) ? (
        <Link href={`/pay/${o.id}`} className="rounded bg-brand p-2 text-center text-white">Payment pending: pay now</Link>
      ) : step >= 0 ? (
        <ol className="flex flex-wrap gap-2" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}
              className={`rounded-full px-3 py-1 text-sm ${i <= step ? "bg-brand text-white" : "bg-chip"}`}>{statusLabel(s)}</li>
          ))}
        </ol>
      ) : (
        <p role="status" className="rounded bg-chip p-2 font-bold">{statusLabel(o.status)}</p>
      )}
      {isOpen(o) && !needsPayment(o) && <p className="text-xs text-muted">This page updates by itself.</p>}
      {o.status === "OutForDelivery" && o.deliveryOtp && (
        <p className="rounded border border-line bg-white p-3">Give this code to the delivery partner: <b className="text-lg">{o.deliveryOtp}</b></p>
      )}

      <div className="flex flex-col gap-1 rounded border border-line bg-white p-3 text-sm">
        {o.items.map((i, k) => (
          <div key={k} className="flex justify-between">
            <span>{i.productName} · {!i.unit || i.unit.includes("kg") ? weightLabel(i.weightGrams) : i.unit.replace("per ", "")} × {i.qty}</span>
            <span>{inr(i.totalPrice)}</span>
          </div>
        ))}
        <div className="mt-1 border-t border-line pt-1">
          {fees.map(([label, amount, sign]) => !!amount && (
            <div key={label} className="flex justify-between"><span>{label}</span><span>{sign}{inr(amount)}</span></div>
          ))}
        </div>
        <div className="flex justify-between border-t border-line pt-1 font-bold"><span>Paid</span><span>{inr(o.totalPaid)}</span></div>
      </div>

      {photo?.photo && <a href={photo.photo.url} target="_blank" rel="noreferrer" className="text-sm underline">View delivery photo</a>}
      {message && <p role="status" className="text-sm">{message}</p>}

      {canCancel(o) && (
        <button className="rounded border border-line p-2 text-brand disabled:opacity-40" disabled={busy}
          onClick={() => confirm("Cancel this order? The money goes back to your LB Wallet.") && act(() => api(`/orders/${id}`, { method: "DELETE" }), "Order cancelled.")}>
          Cancel order
        </button>
      )}
      {o.status === "Delivered" && (o.rating ? (
        <p className="text-sm">You rated this order {"★".repeat(o.rating)}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <b className="text-sm">Rate this order</b>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={stars === n} onClick={() => setStars(n)}
                className={`rounded border px-3 py-1 ${stars >= n ? "border-brand bg-brand text-white" : "border-line"}`}>★</button>
            ))}
          </div>
          <button className="rounded border border-line p-2 disabled:opacity-40" disabled={busy || !stars}
            onClick={() => act(() => api(`/orders/${id}/rating`, { method: "POST", body: JSON.stringify({ rating: stars }) }), "Thanks for rating!")}>
            Submit rating
          </button>
        </div>
      ))}
    </>
  );
}
