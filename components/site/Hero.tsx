import Link from "next/link";
import HeroCtas from "./HeroCtas";
import HeroStage from "./HeroStage";

// Each letter or word rises in turn; `from` is the index of its first character so the delays run on across the heading.
const step = (i: number) => ({ "--d": `${0.15 + i * 0.06}s` }) as React.CSSProperties;
const letters = (t: string, from: number) =>
  [...t].map((c, i) => <span key={i} style={step(from + i)} className="rise inline-block">{c}</span>);
const words = (t: string, from: number) =>
  t.split(" ").map((w, i) => <span key={i} style={step(from + i * 2)} className="rise inline-block">{w}{"\u00A0"}</span>);

export default function Hero() {
  return (
    <section
      data-hero-section
      className="relative isolate mb-8 flex min-h-[520px] items-center overflow-hidden bg-wood px-5 pt-10 pb-12 text-cream md:mb-12 lg:min-h-[640px] lg:py-16"
    >
      <HeroStage />
      <div data-hero-content className="relative z-10 mx-auto w-full max-w-[1500px] lg:px-10">
        <div className="ml-auto min-w-0 w-full max-w-md lg:max-w-[520px]">
          <h1 aria-label="Fresh Meat" className="text-[clamp(3rem,6vw,5.5rem)] font-extrabold leading-[0.98] tracking-tight">
            <span aria-hidden className="inline-block">{letters("Fresh", 0)}</span>{" "}
            <span aria-hidden className="inline-block text-brand">{letters("Meat", 5)}</span>
          </h1>
          <p className="mt-5 text-xl font-semibold leading-snug text-balance text-cream sm:text-2xl lg:text-3xl">
            {words("From Butcher to Kitchen, Never Frozen", 9)}
          </p>
          <div className="rise [--d:1.5s]"><HeroCtas /></div>
          <ul aria-label="What you can order" className="rise mt-8 flex flex-wrap gap-2 [--d:1.7s]">
            {["Poultry", "Meat", "Seafood", "Eggs"].map((c) => (
              <li key={c}><Link href="/shops" className="inline-block rounded-full border border-cream/40 bg-wood/40 px-4 py-2 text-sm font-bold text-cream backdrop-blur-sm transition-colors hover:border-cream hover:bg-cream/10">{c}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
