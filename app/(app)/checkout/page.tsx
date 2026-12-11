"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAddresses } from "@/lib/addresses";
import { api, ApiError } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { openSlots, quoteBlocker, toItems, type Quote, type Slot } from "@/lib/checkout";
import { clock, inr } from "@/lib/format";
import { useGet } from "@/lib/use-get";
import { useNow } from "@/lib/use-now";

type Wallet = { referralWalletBalance: number; refundWalletBalance: number };
type Coupon = { code: string; label: string };
const box = "rounded border border-line bg-white p-3 text-sm";

export default function Checkout() {
  const router = useRouter();
  const { lines, loggedIn } = useApp();
  const { selected: address, error: addressError } = useAddresses();
  const { data: slots, error: slotError } = useGet<Slot[]>("/slots");
  const { data: wallet } = useGet<Wallet>(loggedIn ? "/customer/wallet" : undefined);
  const now = useNow() * 1000; // ticks, so a slot drops off at its cut-off
  const [picked, setPicked] = useState("");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState("");
  const [useWallet, setUseWallet] = useState(false);
  const [useRefund, setUseRefund] = useState(false);
  const [round, setRound] = useState(0); // bump to price the cart again
  const [result, setResult] = useState<{ key: string; quote?: Quote; error?: string }>();
  const [busy, setBusy] = useState(false);
  const [placeError, setPlaceError] = useState("");

  const open = openSlots(slots ?? [], now);
  const slot = open.find((s) => s.id === picked) ?? open[0];
  const shopId = lines[0]?.shopId;
  const { data: coupons } = useGet<Coupon[]>(loggedIn && shopId && slot ? `/coupons/available?shopId=${shopId}&slotId=${slot.id}` : undefined);

  const order = slot && shopId
    ? {
        shopId,
        slotId: slot.id,
        addressId: address?.id,
        items: toItems(lines),
        couponCode: coupon || undefined,
        useWallet: useWallet || undefined,
        useRefundWallet: useRefund || undefined,
      }
    : undefined;
  const body = order && loggedIn ? JSON.stringify(order) : "";
  const key = `${round}:${body}`;

  useEffect(() => {
    if (!body) return;
    let live = true;
    api<Quote>("/orders/quote", { method: "POST", body }).then(
      (quote) => live && setResult({ key, quote }),
      (e: Error) => live && setResult({ key, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [body, key]);

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to check out.</p>;
  if (!lines.length) return <p>Your cart is empty. <Link href="/shops" className="underline">Browse shops</Link></p>;

  const current = result?.key === key ? result : undefined;
  const quote = current?.quote;
  const blocker = quote ? quoteBlocker(quote) : "";

  async function place() {
    if (!order || !quote || !address) return;
    setBusy(true);
    setPlaceError("");
    try {
      const placed = await api<{ id: string }>("/orders", { method: "POST", body: JSON.stringify({ ...order, expectedTotal: quote.totalPaid }) });
      router.push(`/pay/${placed.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.code === "PRICE_CHANGED") setRound((n) => n + 1);
      setPlaceError((e as Error).message);
      setBusy(false);
    }
  }

  const row = (label: string, amount: number, sign = "") =>
    amount > 0 && <div className="flex justify-between"><span>{label}</span><span>{sign}{inr(amount)}</span></div>;

  return (
    <>
      <h1 className="text-xl font-bold">Checkout</h1>
      <Link href="/location" className={box}>
        {address ? <><b>{address.label}</b><br />{address.addressLine1}</> : addressError || "Choose a delivery address"}
      </Link>

      <h2 className="font-bold">Delivery slot (today)</h2>
      {slotError && <p role="alert" className="text-brand">{slotError}</p>}
      {slots && !open.length && <p>All of today’s slots are closed. Please try again tomorrow.</p>}
      <div className="flex flex-wrap gap-2">
        {open.map((s) => (
          <button key={s.id} aria-pressed={s.id === slot?.id} onClick={() => setPicked(s.id)}
            className={`rounded-full border px-3 py-1 text-sm ${s.id === slot?.id ? "border-brand bg-brand text-white" : "border-line"}`}>
            {clock(s.startTime)} – {clock(s.endTime)}
          </button>
        ))}
      </div>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim()); setUseWallet(false); }}>
        <input className="flex-1 rounded border border-line p-2" aria-label="Coupon code" placeholder="Coupon code" list="coupons"
          value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <datalist id="coupons">{coupons?.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}</datalist>
        <button className="rounded border border-line px-3">Apply</button>
      </form>
      {!!wallet?.referralWalletBalance && (
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={useWallet} onChange={(e) => { setUseWallet(e.target.checked); setCoupon(""); setCode(""); }} />
          Use LB Wallet ({inr(wallet.referralWalletBalance)}). It can’t be combined with a coupon.
        </label>
      )}
      {!!wallet?.refundWalletBalance && (
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={useRefund} onChange={(e) => setUseRefund(e.target.checked)} />
          Use refund balance ({inr(wallet.refundWalletBalance)})
        </label>
      )}

      {body && !current && <p>Getting your bill…</p>}
      {current?.error && <p role="alert" className="text-brand">{current.error}</p>}
      {quote && (
        <div className={`${box} flex flex-col gap-1`}>
          {row("Items", quote.itemsTotal)}
          {row("Delivery", quote.deliveryFee)}
          {row("Handling", quote.handlingFee)}
          {row("GST", quote.gstAmount)}
          {row("Coupon", quote.couponDiscount, "−")}
          {row("LB Wallet", quote.referralWalletDiscount, "−")}
          {row("Refund balance", quote.refundWalletDiscount, "−")}
          <div className="flex justify-between border-t border-line pt-1 font-bold"><span>To pay</span><span>{inr(quote.totalPaid)}</span></div>
        </div>
      )}
      {(blocker || placeError) && <p role="alert" className="text-sm text-brand">{blocker || placeError}</p>}
      <button className="rounded bg-brand p-2 text-white disabled:opacity-40" disabled={busy || !address || !quote || !!blocker} onClick={place}>
        {busy ? "Placing order…" : "Place order and pay"}
      </button>
    </>
  );
}
