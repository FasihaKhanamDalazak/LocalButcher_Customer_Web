import { notFound } from "next/navigation";
import { Suspense } from "react";
import { inr, orders, STATUSES } from "@/lib/mock";

async function Order({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = orders.find((x) => x.id === id);
  if (!o) notFound();
  const step = STATUSES.indexOf(o.status);
  return (
    <>
      <h1 className="text-xl font-bold">Order {o.id}</h1>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s, i) => (
          <span key={s} className={`rounded-full px-3 py-1 text-sm ${i <= step ? "bg-brand text-white" : "bg-chip"}`}>{s}</span>
        ))}
      </div>
      <div className="flex h-40 items-center justify-center rounded bg-chip text-sm text-muted">Live map (later)</div>
      <div className="rounded border border-line bg-white p-3">{o.items}<br /><b>{inr(o.total)}</b></div>
      <div className="flex gap-2 text-sm">
        <button className="flex-1 rounded border border-line p-2" disabled>Invoice</button>
        <button className="flex-1 rounded border border-line p-2" disabled>Rate</button>
        <button className="flex-1 rounded border border-line p-2" disabled>Cancel</button>
      </div>
    </>
  );
}

export default function Page(props: PageProps<"/orders/[id]">) {
  return <Suspense fallback={<p>Loading…</p>}><Order params={props.params} /></Suspense>;
}
