import { Suspense } from "react";
import OrderView from "@/components/OrderView";

async function Order({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderView key={id} id={id} />;
}

export default function Page(props: PageProps<"/orders/[id]">) {
  return <Suspense fallback={<p>Loading…</p>}><Order params={props.params} /></Suspense>;
}
