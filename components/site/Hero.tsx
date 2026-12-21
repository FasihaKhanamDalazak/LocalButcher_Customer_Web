import Link from "next/link";
import HeroCtas from "./HeroCtas";
import HeroStage from "./HeroStage";

export default function Hero() {
  return (
    <section
      data-hero-section
      className="relative isolate mb-8 flex min-h-[520px] items-center overflow-hidden bg-wood px-5 pt-10 pb-12 text-cream md:mb-12 lg:min-h-[640px] lg:py-16"
    >
      <HeroStage />
      <div data-hero-content className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="ml-auto min-w-0 w-full max-w-md lg:max-w-[640px] lg:pr-0">
          <h1 aria-label="Fresh Meat" className="text-[clamp(3rem,6vw,5.5rem)] font-extrabold leading-[0.98] tracking-tight">
            <span aria-hidden className="rise inline-block">Fresh</span>{" "}
            <span aria-hidden className="rise inline-block text-brand [--d:0.15s]">Meat</span>
          </h1>
          <p className="rise mt-5 text-xl font-semibold leading-snug text-balance text-cream [--d:0.4s] sm:text-2xl lg:text-3xl">
            From Butcher to Kitchen, Never Frozen
          </p>
          <div className="rise [--d:0.65s]"><HeroCtas /></div>
          <ul aria-label="What you can order" className="rise mt-8 flex flex-wrap gap-2 [--d:0.85s]">
            {["Poultry", "Meat", "Seafood", "Eggs"].map((c) => (
              <li key={c}><Link href="/shops" className="inline-block rounded-full border border-cream/40 bg-wood/40 px-4 py-2 text-sm font-bold text-cream backdrop-blur-sm transition-colors hover:border-cream hover:bg-cream/10">{c}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
