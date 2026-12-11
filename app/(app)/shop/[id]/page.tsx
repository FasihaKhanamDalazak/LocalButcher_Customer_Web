import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { inr, products, shops } from "@/lib/mock";

async function Shop({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = shops.find((s) => s.id === id);
  if (!shop) notFound();
  return (
    <>
      <h1 className="text-xl font-bold">{shop.name}</h1>
      <p className="text-sm text-muted">{shop.area} · ★ {shop.rating} · {shop.open ? "Open" : "Closed"}</p>
      {products.map((p) => (
        <Link key={p.id} href={`/shop/${id}/${p.id}`} className="flex justify-between rounded border border-line bg-white p-3">
          <span><b>{p.name}</b><br /><span className="text-sm text-muted">{p.category}</span></span>
          <span>{inr(p.pricePerKg)}/kg</span>
        </Link>
      ))}
    </>
  );
}

export default function Page(props: PageProps<"/shop/[id]">) {
  return <Suspense fallback={<p>Loading…</p>}><Shop params={props.params} /></Suspense>;
}
