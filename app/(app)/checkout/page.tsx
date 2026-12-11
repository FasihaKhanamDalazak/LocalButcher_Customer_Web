"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Bill, { useBill } from "@/components/Bill";
import { useApp } from "@/lib/app-state";
import { useAddresses } from "@/lib/addresses";
import { slots } from "@/lib/mock";

export default function Checkout() {
  const router = useRouter();
  const { lines, loggedIn } = useApp();
  const { selected: addr, error } = useAddresses();
  const [slot, setSlot] = useState(slots[0]);
  const [wallet, setWallet] = useState(false);
  const bill = useBill(wallet ? 50 : 0); // fake wallet balance of 50

  if (!loggedIn || !lines.length) return <p>Log in and add items first.</p>;

  return (
    <>
      <h1 className="text-xl font-bold">Checkout</h1>
      <Link href="/location" className="rounded border border-line bg-white p-3 text-sm">
        {addr ? <><b>{addr.label}</b><br />{addr.addressLine1}</> : error || "Choose a delivery address"}
      </Link>
      <div className="flex flex-wrap gap-2">
        {slots.map((s) => (
          <button key={s} onClick={() => setSlot(s)}
            className={`rounded-full border px-3 py-1 text-sm ${slot === s ? "border-brand bg-brand text-white" : "border-line"}`}>{s}</button>
        ))}
      </div>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={wallet} onChange={(e) => setWallet(e.target.checked)} /> Use wallet balance (₹50)</label>
      <Bill bill={bill} />
      <button className="rounded bg-brand p-2 text-white disabled:opacity-40" disabled={!addr} onClick={() => router.push("/pay/ORD1002")}>Place order and pay</button>
    </>
  );
}
