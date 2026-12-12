import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";

// Every page except the hero lives here, under one plain header.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense><AppHeader /></Suspense>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-24 pt-6 md:pb-10">{children}</main>
    </>
  );
}
