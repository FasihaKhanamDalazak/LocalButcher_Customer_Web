import Link from "next/link";
import { inr, orders, shops } from "@/lib/mock";

export default function Orders() {
  return (
    <>
      <h1 className="text-xl font-bold">Your orders</h1>
      {orders.map((o) => (
        <Link key={o.id} href={`/orders/${o.id}`} className="flex justify-between rounded border border-line bg-white p-3">
          <span><b>{shops.find((s) => s.id === o.shopId)?.name}</b><br /><span className="text-sm text-muted">{o.items}</span></span>
          <span className="text-right"><span className="rounded-full bg-chip px-2 py-0.5 text-xs">{o.status}</span><br />{inr(o.total)}</span>
        </Link>
      ))}
    </>
  );
}
