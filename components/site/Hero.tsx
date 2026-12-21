import HeroCtas from "./HeroCtas";
import HeroStage from "./HeroStage";

export default function Hero() {
  return (
    <section
      data-hero-section
      className="relative isolate mb-8 flex min-h-[520px] items-start overflow-hidden bg-wood px-5 pt-10 pb-12 text-cream md:mb-12 lg:min-h-[600px] lg:pt-14 lg:pb-16"
    >
      <HeroStage />
      <div data-hero-content className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="ml-auto min-w-0 w-full max-w-md lg:max-w-[460px] lg:pr-6">
          <h1 aria-label="Fresh Meat" className="text-[clamp(2.6rem,5vw,4.25rem)] font-extrabold leading-[0.98] tracking-tight">
            <span aria-hidden className="rise inline-block">Fresh</span>{" "}
            <span aria-hidden className="rise inline-block text-brand [--d:0.15s]">Meat</span>
          </h1>
          <p className="rise mt-5 max-w-xl text-base leading-relaxed text-white/85 [--d:0.4s] sm:text-lg">
            From Butcher to Kitchen, Never Frozen
          </p>
          <div className="rise [--d:0.65s]"><HeroCtas /></div>
        </div>
      </div>
    </section>
  );
}
