import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-5">
      <div className="rounded-t-3xl rounded-b-lg bg-brand p-6 pt-14 text-cream">
        <h1 className="text-3xl font-extrabold tracking-tight">We couldn&apos;t find that page</h1>
        <p className="mt-1 text-cream/85">The link may be old, or the page has moved.</p>
      </div>
      <div className="flex gap-3">
        <Link href="/" className="btn px-8 py-3">Go home</Link>
        <Link href="/shops" className="btn-ghost px-8 py-3">Find butchers</Link>
      </div>
    </main>
  );
}
