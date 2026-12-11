import { Suspense } from "react";
import Menu from "@/components/Menu";

async function Shop({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Menu key={id} shopId={id} />;
}

export default function Page(props: PageProps<"/shop/[id]">) {
  return <Suspense fallback={<p>Loading…</p>}><Shop params={props.params} /></Suspense>;
}
