"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/app-state";

type Stage = "choose" | "processing" | "success" | "failed";

// Fake payment: the two buttons stand in for Cashfree's success and failure returns.
export default function PayPanel({ orderId }: { orderId: string }) {
  const { clear } = useApp();
  const [stage, setStage] = useState<Stage>("choose");

  function pay(ok: boolean) {
    setStage("processing");
    setTimeout(() => {
      setStage(ok ? "success" : "failed");
      if (ok) clear();
    }, 1200);
  }

  return (
    <>
      <h1 className="text-xl font-bold">Payment · {orderId}</h1>
      {stage === "choose" && (
        <>
          {["UPI", "Card", "Netbanking"].map((m) => <div key={m} className="rounded border border-line bg-white p-3">{m}</div>)}
          <button className="rounded bg-brand p-2 text-white" onClick={() => pay(true)}>Pay (simulate success)</button>
          <button className="rounded border border-line p-2" onClick={() => pay(false)}>Simulate failure</button>
        </>
      )}
      {stage === "processing" && <p>Processing payment…</p>}
      {stage === "success" && <><p>Payment received.</p><Link href="/orders/ORD1001" className="rounded bg-brand p-2 text-center text-white">Track order</Link></>}
      {stage === "failed" && <><p className="text-brand">Payment failed.</p><button className="rounded bg-brand p-2 text-white" onClick={() => setStage("choose")}>Try again</button></>}
    </>
  );
}
