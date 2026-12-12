import { Suspense } from "react";
import SupportChat from "@/components/SupportChat";

async function Chat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupportChat key={id} id={id} />;
}

export default function Page(props: PageProps<"/support/[id]">) {
  return <Suspense fallback={<p>Loading…</p>}><Chat params={props.params} /></Suspense>;
}
