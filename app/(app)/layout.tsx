import AppHeader from "@/components/AppHeader";

// Every page except the hero lives here, under one plain header.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 p-4">{children}</main>
    </>
  );
}
