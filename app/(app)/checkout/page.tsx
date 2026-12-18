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

  if (!loggedIn) return <Empty title="Log in to check out" href="/login" action="Log in" />;
  if (!lines.length) return <Empty title="Your cart is empty" href="/shops" action="Browse shops" />;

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
    amount > 0 && <div className="flex justify-between"><span>{label}</span><span className="tabular-nums">{sign}{inr(amount)}</span></div>;

  return (
    <div className="wide grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 lg:max-w-none">
      <h1 className="page-title">Checkout</h1>
      <h2 className="label">Deliver to</h2>
      <Link href="/location" className="card flex items-center justify-between gap-3 text-sm">
        {address ? <span><b>{address.label}</b><br />{address.addressLine1}</span> : <span>{addressError || "Choose a delivery address"}</span>}
        <span className="shrink-0 font-semibold text-brand">Change</span>
      </Link>

      <h2 className="label">Delivery slot today</h2>
      {slotError && <p role="alert" className="notice">{slotError}</p>}
      {slots && !open.length && <p className="notice">All of today’s slots are closed. Please try again tomorrow.</p>}
      <div className="flex flex-wrap gap-2">
        {open.map((s) => (
          <button key={s.id} aria-pressed={s.id === slot?.id} onClick={() => setPicked(s.id)}
            className="chip">
            {clock(s.startTime)} – {clock(s.endTime)}
          </button>
        ))}
      </div>

      <h2 className="label">Offers</h2>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim()); setUseWallet(false); }}>
        <input className="field flex-1" aria-label="Coupon code" placeholder="Coupon code" list="coupons"
          value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <datalist id="coupons">{coupons?.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}</datalist>
        <button className="btn-ghost">Apply</button>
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

      </div>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 lg:sticky lg:top-20 lg:max-w-none">
      {body && !current && <div role="status" aria-label="Getting your bill" className="h-40 skeleton rounded-xl" />}
      {current?.error && <p role="alert" className="notice">{current.error}</p>}
      {quote && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-wood px-5 py-4 text-sm text-cream">
          {row("Items", quote.itemsTotal)}
          {row("Delivery", quote.deliveryFee)}
          {row("Handling", quote.handlingFee)}
          {row("GST", quote.gstAmount)}
          {row("Coupon", quote.couponDiscount, "−")}
          {row("LB Wallet", quote.referralWalletDiscount, "−")}
          {row("Refund balance", quote.refundWalletDiscount, "−")}
          <div className="mt-2 flex justify-between border-t border-cream/20 pt-3 text-xl font-extrabold"><span>To pay</span><span className="tabular-nums">{inr(quote.totalPaid)}</span></div>
        </div>
      )}
      {(blocker || placeError) && <p role="alert" className="notice">{blocker || placeError}</p>}
      <button className="btn py-3.5 text-lg" disabled={busy || !address || !quote || !!blocker} onClick={place}>
        {busy ? "Placing order…" : "Place order and pay"}
      </button>
      </div>
    </div>
  );
}

function Empty({ title, href, action }: { title: string; href: string; action: string }) {
  return (
    <div className="flex flex-col items-start gap-3 py-10">
      <h1 className="page-title">{title}</h1>
      <Link href={href} className="btn">{action}</Link>
    </div>
  );
}
