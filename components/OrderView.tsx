"use client";

import Link from "next/link";
import { useState } from "react";
import LoginPrompt from "@/components/LoginPrompt";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { clock, inr } from "@/lib/format";
import { canCancel, isOpen, needsPayment, orderNo, STEPS, statusLabel, weightLabel, type Order } from "@/lib/orders";
import { useGet } from "@/lib/use-get";

export default function OrderView({ id }: { id: string }) {
  const { loggedIn } = useApp();
  const { data: o, error, reload } = useGet<Order>(`/orders/${id}`, 15_000); // refreshes while the page is open
  const { data: photo } = useGet<{ photo: { url: string } | null }>(o?.status === "Delivered" ? `/orders/${id}/delivery-photo` : undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stars, setStars] = useState(0);

  if (!loggedIn) return <LoginPrompt to="see your order" />;
  if (error) return <p role="alert" className="notice">{error}</p>;
  if (!o) return <div role="status" aria-label="Loading order" className="h-48 skeleton rounded-xl" />;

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
      <div className={`rounded-t-3xl rounded-b-lg p-6 pt-12 text-cream ${isOpen(o) || o.status === "Delivered" ? "bg-brand" : "shutter"}`}>
        <p className="text-sm text-cream/85">{o.shop?.name}</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{needsPayment(o) ? "Payment pending" : statusLabel(o.status)}</h1>
        <p className="mt-1 text-sm text-cream/85">
          Order {orderNo(o.orderNumber)}{o.slot && `, ${clock(o.slot.startTime)} to ${clock(o.slot.endTime)}`}, {o.orderDate}
        </p>
      </div>

      {needsPayment(o) ? (
        <Link href={`/pay/${o.id}`} className="btn py-3.5 text-lg">Pay now</Link>
      ) : step >= 0 ? (
        <ol className="flex flex-col" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className="flex items-center gap-4">
              <span className="flex flex-col items-center self-stretch">
                <span className={`mt-3 size-4 shrink-0 rounded-full border-2 ${i < step ? "border-brand bg-brand" : i === step ? "pulse-ring border-brand bg-brand" : "border-line bg-white"}`} />
                {i < STEPS.length - 1 && <span className={`w-0.5 flex-1 ${i < step ? "bg-brand" : "bg-line"}`} />}
              </span>
              <span className={`py-2 ${i === step ? "font-extrabold" : i < step ? "font-semibold" : "text-muted"}`}>{statusLabel(s)}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {isOpen(o) && !needsPayment(o) && <p className="text-xs text-muted">This page updates by itself.</p>}
      {o.status === "OutForDelivery" && o.deliveryOtp && (
        <p className="rounded-xl bg-wood px-5 py-4 text-cream">Give this code to the delivery partner <b className="ml-2 text-3xl tracking-widest tabular-nums">{o.deliveryOtp}</b></p>
      )}

      <div className="card flex flex-col gap-1 text-sm">
        {o.items.map((i, k) => (
          <div key={k} className="flex justify-between">
            <span>{i.productName} · {!i.unit || i.unit.includes("kg") ? weightLabel(i.weightGrams) : i.unit.replace("per ", "")} × {i.qty}</span>
            <span className="tabular-nums">{inr(i.totalPrice)}</span>
          </div>
        ))}
        <div className="mt-1 border-t border-line pt-1">
          {fees.map(([label, amount, sign]) => !!amount && (
            <div key={label} className="flex justify-between"><span>{label}</span><span className="tabular-nums">{sign}{inr(amount)}</span></div>
          ))}
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold"><span>Paid</span><span className="tabular-nums">{inr(o.totalPaid)}</span></div>
      </div>

      {photo?.photo && <a href={photo.photo.url} target="_blank" rel="noreferrer" className="font-semibold text-brand hover:underline">View delivery photo</a>}
      {message && <p role="status" className="notice">{message}</p>}

      {canCancel(o) && (
        <button className="btn-ghost text-brand!" disabled={busy}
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
          <button className="btn-ghost" disabled={busy || !stars}
            onClick={() => act(() => api(`/orders/${id}/rating`, { method: "POST", body: JSON.stringify({ rating: stars }) }), "Thanks for rating!")}>
            Submit rating
          </button>
        </div>
      ))}
    </>
  );
}
