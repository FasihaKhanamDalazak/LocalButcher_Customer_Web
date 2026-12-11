"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Bill, { useBill } from "@/components/Bill";
import { useApp } from "@/lib/app-state";
import { addresses, slots } from "@/lib/mock";

export default function Checkout() {
  const router = useRouter();
  const { lines, addressId, loggedIn } = useApp();
  const [slot, setSlot] = useState(slots[0]);
  const [wallet, setWallet] = useState(false);
  const bill = useBill(wallet ? 50 : 0); // fake wallet balance of 50
  const addr = addresses.find((a) => a.id === addressId);

  if (!loggedIn || !lines.length) return <p>Log in and add items first.</p>;

  return (
    <>
      <h1 className="text-xl font-bold">Checkout</h1>
      <div className="rounded border border-line bg-white p-3 text-sm"><b>{addr?.label}</b><br />{addr?.line}</div>
      <div className="flex flex-wrap gap-2">
        {slots.map((s) => (
          <button key={s} onClick={() => setSlot(s)}
            className={`rounded-full border px-3 py-1 text-sm ${slot === s ? "border-brand bg-brand text-white" : "border-line"}`}>{s}</button>
        ))}
      </div>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={wallet} onChange={(e) => setWallet(e.target.checked)} /> Use wallet balance (₹50)</label>
      <Bill bill={bill} />
      <button className="rounded bg-brand p-2 text-white" onClick={() => router.push("/pay/ORD1002")}>Place order and pay</button>
    </>
  );
}
