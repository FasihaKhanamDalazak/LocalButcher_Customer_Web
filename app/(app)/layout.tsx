import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { getHomeData } from "@/lib/lb-api";

async function Footer() {
  const { support } = await getHomeData();
  return <div className="bg-wood pb-14 md:pb-0"><SiteFooter support={support} /></div>;
}

// Every page except the home page lives here: one header, one footer, content in between.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense><AppHeader /></Suspense>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6 md:pb-14">{children}</main>
      <Suspense fallback={null}><Footer /></Suspense>
    </div>
  );
}
