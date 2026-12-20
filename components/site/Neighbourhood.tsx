import Link from "next/link";
import type { Slot } from "@/lib/lb-api";
import HeroLive from "./HeroLive";

// Each line says something the app really does (same facts as the "Why LocalButcher" section).
const STORY = [
  { title: "Your butcher is a few streets away.", body: "Every order comes from a local butcher shop that delivers within its own radius." },
  { title: "Cut when you order.", body: "Your butcher cuts when you order, so the meat reaches you fresh." },
  { title: "At your door in the window you pick.", body: "Choose the slot that fits your day. Every slot has a clear order cut-off." },
];
function Hero({ slots }: { slots: Slot[] }) {
  return (
    <div>
      <h1 className="text-[clamp(2.5rem,5.4vw,4.75rem)] font-extrabold leading-[1.05] tracking-tight text-balance text-ink">Fresh meat from the butcher down your street.</h1>
      <p className="mt-6 max-w-md text-lg text-muted">Chicken, mutton, seafood and eggs, cut to order and delivered in the window you choose. Never frozen.</p>
      <Link href="/shops" className="group mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-line bg-white p-2 pl-5 shadow-xl">
        <span aria-hidden className="pulse-ring size-2.5 shrink-0 rounded-full bg-brand" />
        <span className="flex-1 truncate text-muted">Choose your delivery address</span>
        <span className="rounded-xl bg-brand px-5 py-3 font-bold text-white transition-colors group-hover:bg-brand-dark">Find butchers</span>
      </Link>
      <div className="mt-6 [&>div]:border-line [&>div]:bg-white [&>div]:text-ink"><HeroLive slots={slots} /></div>
    </div>
  );
}

export default function Neighbourhood({ slots }: { slots: Slot[] }) {
  return (
    <section className="bg-cream px-5 py-14">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <Hero slots={slots} />
        <ul className="grid gap-4 md:grid-cols-3">
          {STORY.map((s) => (
            <li key={s.title} className="rounded-xl border border-line border-l-8 border-l-brand bg-white p-6">
              <h2 className="text-xl font-extrabold text-balance">{s.title}</h2>
              <p className="mt-2 text-muted">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
    );
}
