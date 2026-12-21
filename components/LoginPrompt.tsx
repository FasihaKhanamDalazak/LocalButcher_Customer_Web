import Link from "next/link";

export default function LoginPrompt({ to }: { to: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="rounded-t-3xl bg-brand p-6 pt-12 text-cream">
        <h1 className="text-3xl font-extrabold tracking-tight">Log in to {to}</h1>
        <p className="mt-1 text-cream/85">It takes a mobile number and a 4 digit OTP.</p>
      </div>
      <div className="flex flex-col gap-5 p-6">
        <ul className="flex flex-col gap-2 font-semibold text-ink">
          {["Track your orders", "Save your delivery addresses", "Use your LB Wallet"].map((t) => (
            <li key={t} className="flex items-center gap-3"><span aria-hidden className="size-2 shrink-0 rounded-full bg-brand" />{t}</li>
          ))}
        </ul>
        <Link href="/login" className="btn self-start px-8 py-3">Log in</Link>
      </div>
      <div aria-hidden className="shutter h-3" />
    </div>
  );
}
