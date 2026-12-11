import { notFound } from "next/navigation";
import { Suspense } from "react";
import AddToCart from "@/components/AddToCart";
import { products, shops } from "@/lib/mock";

async function Product({ params }: { params: Promise<{ id: string; productId: string }> }) {
  const { id, productId } = await params;
  const product = products.find((p) => p.id === productId);
  if (!product || !shops.some((s) => s.id === id)) notFound();
  return <AddToCart shopId={id} product={product} />;
}

export default function Page(props: PageProps<"/shop/[id]/[productId]">) {
  return <Suspense fallback={<p>Loading…</p>}><Product params={props.params} /></Suspense>;
}
