import { Suspense } from "react";
import PayPanel from "@/components/PayPanel";

async function Pay({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <PayPanel key={orderId} orderId={orderId} />;
}

export default function Page(props: PageProps<"/pay/[orderId]">) {
  return <Suspense fallback={<p>Loading…</p>}><Pay params={props.params} /></Suspense>;
}
