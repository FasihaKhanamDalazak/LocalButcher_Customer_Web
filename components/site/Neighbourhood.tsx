import Link from "next/link";
import type { Slot } from "@/lib/lb-api";
import HeroLive from "./HeroLive";
import HeroStage from "./HeroStage";

const TRUST_POINTS = ["Cut to order", "Never frozen", "Daily market rate"];

function Hero({ slots }: { slots: Slot[] }) {
  return (
    <section
      data-hero-section
      className="relative isolate mb-8 flex min-h-[520px] items-start overflow-hidden bg-wood px-5 pt-10 pb-12 text-cream md:mb-12 lg:min-h-[600px] lg:pt-14 lg:pb-16"
    >
      <HeroStage />
      <div data-hero-content className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="ml-auto min-w-0 w-full max-w-md lg:max-w-[460px] lg:pr-6">
          <h1
            data-split="hero"
            className="max-w-xl text-[clamp(2.1rem,3.8vw,3.25rem)] font-extrabold leading-[0.98] tracking-tight text-balance"
          >
            Fresh <span className="text-[#EF8064]">Local</span> Meat,{" "}
            <span className="block">Cut to <span className="text-[#EF8064]">Order.</span></span>
          </h1>
          <p data-hero className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Chicken, mutton, seafood and eggs from the butcher down your street — never frozen, delivered in the slot you pick.
          </p>
          <Link
            data-hero
            href="/shops"
            className="group mt-7 flex w-full max-w-xl items-center gap-3 rounded-2xl border border-white/60 bg-white p-2 pl-4 text-ink shadow-[0_16px_40px_rgba(0,0,0,0.24)] transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-[0_20px_44px_rgba(0,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-brand" />
            <span className="flex-1 truncate text-sm text-muted sm:text-base">Choose your delivery address</span>
            <span className="shrink-0 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition-colors group-hover:bg-brand-dark sm:px-5 sm:text-base">
              Find butchers
            </span>
          </Link>
          <div
            data-hero
            className="mt-4 [&>div]:w-fit [&>div]:max-w-full [&>div]:flex-wrap [&>div]:border-cream/20 [&>div]:bg-wood/65 [&>div]:text-cream [&>div]:shadow-[0_8px_24px_rgba(0,0,0,0.16)] [&>div]:backdrop-blur-md [&>div>span:last-child]:min-w-0"
          >
            <HeroLive slots={slots} />
          </div>
          <ul
            data-hero
            aria-label="Freshness and delivery promises"
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-cream/90 sm:text-sm"
          >
            <li className="flex items-center gap-2">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4 text-gold">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4 20 8.5-8.5M9 10l5 5M13 6l5-4 4 4-4 5m-8 1 4 4" />
              </svg>
              {TRUST_POINTS[0]}
            </li>
            <li className="flex items-center gap-2">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4 text-gold">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 4c-7 0-13 3.5-13 9a5 5 0 0 0 5 5c5.5 0 8-7 8-14ZM4 21c1.7-4.8 5-7.5 9-10" />
              </svg>
              {TRUST_POINTS[1]}
            </li>
            <li className="flex items-center gap-2">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4 text-gold">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 13 11 22 2 13l9-9 9 9Zm-9-9V2h9v9h-2" />
                <circle cx="15.5" cy="8.5" r=".75" fill="currentColor" />
              </svg>
              {TRUST_POINTS[2]}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function Neighbourhood({ slots }: { slots: Slot[] }) {
  return <Hero slots={slots} />;
}
