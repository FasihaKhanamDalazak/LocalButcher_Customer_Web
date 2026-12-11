"use client";

import Link from "next/link";
import { useApp } from "@/lib/app-state";
import { addresses } from "@/lib/mock";

export default function Location() {
  const { addressId, setAddressId } = useApp();
  return (
    <>
      <h1 className="text-xl font-bold">Deliver to</h1>
      {addresses.map((a) => (
        <label key={a.id} className="flex gap-3 rounded border border-line bg-white p-3">
          <input type="radio" name="addr" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
          <span><b>{a.label}</b><br />{a.line}</span>
        </label>
      ))}
      <button className="rounded border border-line p-2 text-left" disabled>+ Add new address (map picker later)</button>
      <Link href="/shops" className="rounded bg-brand p-2 text-center text-white">Deliver here</Link>
    </>
  );
}
