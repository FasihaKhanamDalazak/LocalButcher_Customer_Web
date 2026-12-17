"use client";

import Link from "next/link";
import LoginPrompt from "@/components/LoginPrompt";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { orderNo, type Order } from "@/lib/orders";
import { CATEGORIES, needsOrder, STATUS_LABEL, type Thread } from "@/lib/support";
import { useGet } from "@/lib/use-get";
import { useNow } from "@/lib/use-now";


export default function Support() {
  const router = useRouter();
  const { loggedIn } = useApp();
  const now = useNow();
  const [category, setCategory] = useState(CATEGORIES[0][0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { data: threads, error: listError } = useGet<Thread[]>(loggedIn ? "/customer/support/threads" : undefined);
  const from = now ? new Date(now * 1000 - 90 * 86_400_000).toISOString().slice(0, 10) : "";
  const { data: orders } = useGet<{ items: Order[] }>(loggedIn && from && needsOrder(category) ? `/orders?limit=50&from=${from}` : undefined);

  if (!loggedIn) return <LoginPrompt to="contact support" />;

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const thread = await api<Thread>("/customer/support/threads", {
        method: "POST",
        body: JSON.stringify({
          category,
          body: String(data.get("body")).trim(),
          orderId: needsOrder(category) ? String(data.get("orderId")) : undefined,
        }),
      });
      router.push(`/support/${thread.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Help and support</h1>
      {listError && <p role="alert" className="notice">{listError}</p>}
      <ul className="panel empty:hidden">
      {threads?.map((t) => (
        <li key={t.id}><Link href={`/support/${t.id}`} className="flex justify-between gap-3 px-5 py-4 transition-colors hover:bg-chip">
          <span><b>{t.categoryLabel}</b>{t.orderNumber && <span className="text-sm text-muted"> · {orderNo(t.orderNumber)}</span>}</span>
          <span className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-semibold text-walnut">{STATUS_LABEL[t.status] ?? t.status}</span>
        </Link></li>
      ))}
      </ul>

      <form className="card flex flex-col gap-2" onSubmit={create}>
        <h2 className="label">New request</h2>
        <label className="flex flex-col gap-1 text-sm">
          What is it about?
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {needsOrder(category) && (
          <label className="flex flex-col gap-1 text-sm">
            Which order?
            <select name="orderId" className="field" required defaultValue="">
              <option value="" disabled>{orders ? "Choose an order" : "Loading…"}</option>
              {orders?.items.map((o) => <option key={o.id} value={o.id}>{orderNo(o.orderNumber)} · {o.shop?.name} · {o.orderDate}</option>)}
            </select>
            {orders?.items.length === 0 && <span className="text-muted">No orders in the last 3 months.</span>}
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm">
          Tell us what happened
          <textarea name="body" className="field" rows={4} required minLength={5} maxLength={2000} />
        </label>
        {error && <p role="alert" className="notice">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send"}</button>
      </form>
    </>
  );
}
