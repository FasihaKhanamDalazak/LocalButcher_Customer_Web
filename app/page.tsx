import FAQSection from "@/components/site/FAQSection";
import HeroLive from "@/components/site/HeroLive";
import Motion from "@/components/site/Motion";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { inr } from "@/lib/format";
import { getHomeData } from "@/lib/lb-api";

// Categories and item names come from the backend: MEAT_CATEGORIES, WEIGHT_OPTIONS_G and the product catalog seed.
const CATEGORIES = [
  { name: "Poultry", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Chicken Curry Cut", "Chicken Boneless", "Chicken Drumsticks", "Chicken Wings", "Chicken Keema"] },
  { name: "Meat", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Mutton Curry Cut", "Mutton Boneless", "Mutton Chops", "Mutton Keema", "Mutton Liver"] },
  { name: "Seafood", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Rohu Fish", "Catla Fish", "Prawns Medium", "Prawns Tiger", "Crab"] },
  { name: "Eggs", sold: "By the pack: 6, 12 or 30", items: ["Eggs 6-Pack", "Eggs 12-Pack", "Eggs 30-Tray", "Country Eggs 6-Pack"] },
];

// Each point maps to something the backend really does: per-shop delivery radius, delivery slots,
// category market rate x shop markup, doorstep delivery photo, free cancel, wallet refund, in-app support.
const WHY = [
  { label: "Neighbourhood first", title: "Your butcher is a shop near you, not a warehouse.", body: "Every order comes from a local butcher shop. Each shop delivers within its own radius, so the person cutting your meat is close by." },
  { label: "Freshness", title: "Cut to order, never frozen.", body: "Your butcher cuts when you order, so the meat reaches you fresh." },
  { label: "Your schedule", title: "You pick the delivery window.", body: "Choose the slot that fits your day. Every slot has a clear order cut-off." },
  { label: "Fair prices", title: "Priced from the day's market rate.", body: "Each category has a daily market rate. A shop's price is that rate plus its own markup, and you see the exact price before you add." },
  { label: "Peace of mind", title: "A photo at your doorstep.", body: "Riders can add a photo at delivery, and you see it with your order in the app." },
  { label: "When plans change", title: "Cancel for free, get your money back, ask us anything.", body: "Cancel before the shop accepts, and a paid order goes back to your LocalButcher wallet. Support is a message away inside the app." },
];

const STEPS = [
  ["Set your location", "We show the shops that deliver to your address. If none cover you yet, we note your area for our expansion list."],
  ["Choose a shop and your cuts", "Every shop sets its own prices, and you see the exact price before you add anything. Weight items come in 500 g, 750 g or 1 kg."],
  ["Pick a delivery window and pay", "Choose the window that suits you and pay online. Wallet balance and referral credit apply at checkout."],
  ["Follow it to your door", "Your order moves from placed to accepted to delivered, and you can see each step as it happens."],
];

const EYEBROW = "text-sm font-semibold uppercase tracking-widest text-brand";
const H2 = "font-display text-4xl font-semibold text-balance md:text-5xl";

export default async function Home() {
  const { config, slots, links, support } = await getHomeData();

  const stats = config && [
    { n: config.deliveryFeeWaived ? 0 : config.deliveryFee, label: "Delivery fee", note: config.freeDeliveryThreshold > 0 ? `Free on items of ${inr(config.freeDeliveryThreshold)} or more` : "Per order" },
    { n: config.handlingFeeWaived ? 0 : config.handlingFee, label: "Handling fee", note: "Per order" },
    config.gstWaived
      ? { n: 0, label: "GST", note: "Not charged on your items" }
      : { n: config.gstPercent, suffix: "%", prefix: "", label: "GST", note: "On your items" },
    { n: config.referralBonusAmount, label: "Referral credit", note: "In your wallet for every successful referral" },
  ];

  return (
    <>
      <Motion />
      <SiteHeader />
      <main>
        {/* Hero: one composition. The dial behind it is the real day of delivery windows. */}
        <section data-hero-section className="relative isolate overflow-hidden" style={{ background: "radial-gradient(640px circle at var(--sx, 30%) var(--sy, 320px), rgba(192,57,43,0.10), transparent 62%)" }}>
          <div className="dots absolute inset-0 -z-10" />
          <div data-hero-content className="mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-6xl flex-col justify-center px-5 py-16">
            <p data-hero data-scramble className={EYEBROW}>Fresh meat, never frozen</p>
            <h1 data-split="hero" className="mt-6 max-w-5xl font-display text-[clamp(3rem,8.6vw,7.75rem)] font-semibold leading-[0.95] tracking-tight text-ink">
              From your butcher to your <em className="text-brand">kitchen.</em>
            </h1>
            <p data-hero className="mt-8 max-w-xl text-lg text-muted">
              Order chicken, mutton, seafood and eggs from butcher shops near you. Cut to order and delivered in the window you choose.
            </p>
            <div data-hero className="mt-8 flex flex-wrap gap-4">
              <a data-magnetic href="#app" className="rounded-full bg-brand px-8 py-4 font-semibold text-white transition-colors hover:bg-brand-dark">Get the app</a>
              <a data-magnetic href="#how" className="rounded-full border border-ink/20 bg-white/60 px-8 py-4 font-semibold text-ink backdrop-blur transition-colors hover:border-brand hover:text-brand">See how it works</a>
            </div>
            <div data-hero className="mt-10"><HeroLive slots={slots} /></div>
          </div>
          <div aria-hidden className="absolute bottom-6 left-1/2 hidden h-12 w-px -translate-x-1/2 overflow-hidden md:block"><div className="scroll-cue h-full w-full bg-ink/40" /></div>
        </section>

        {/* Why LocalButcher */}
        <section id="why" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <p className={EYEBROW} data-scramble>Why LocalButcher</p>
          <h2 data-split className={`mt-4 max-w-3xl ${H2}`}>Local shops. Honest prices. Fresh meat.</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <article
                key={w.title}
                data-reveal
                data-tilt
                className={`group relative overflow-hidden rounded-3xl p-8 ${i === 0 ? "bg-walnut text-cream lg:col-span-2 lg:p-10" : i === 5 ? "bg-chip lg:col-span-3" : "border border-line bg-white"}`}
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(202,164,58,0.22), transparent 65%)" }} />
                <p className={`relative text-xs font-semibold uppercase tracking-widest ${i === 0 ? "text-gold" : "text-brand"}`}>{w.label}</p>
                <h3 className={`relative mt-4 font-display font-semibold text-balance ${i === 0 ? "text-4xl lg:text-5xl" : "text-2xl"}`}>{w.title}</h3>
                <p className={`relative mt-4 max-w-xl ${i === 0 ? "text-lg text-cream/80" : "text-muted"}`}>{w.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* What you can order */}
        <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
          <h2 data-split className={`max-w-2xl ${H2}`}>Four things, sold the way you cook them.</h2>
          <p data-reveal className="mt-4 max-w-xl text-muted">Prices differ from shop to shop, so we show them inside each shop, not here.</p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <article key={c.name} data-reveal data-tilt className="group relative overflow-hidden rounded-3xl border border-line bg-white p-8 transition-colors duration-500 hover:border-walnut hover:bg-walnut hover:text-cream">
                <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(202,164,58,0.28), transparent 65%)" }} />
                <h3 className="relative font-display text-4xl font-semibold">{c.name}</h3>
                <p className="relative mt-1 text-sm text-muted transition-colors duration-500 group-hover:text-gold">{c.sold}</p>
                <ul className="relative mt-7 flex flex-wrap gap-2">
                  {c.items.map((it, i) => (
                    <li key={it} style={{ transitionDelay: `${i * 40}ms` }} className="rounded-full bg-chip px-3.5 py-1.5 text-sm text-ink transition-all duration-500 group-hover:-translate-y-1 group-hover:bg-cream/10 group-hover:text-cream">{it}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 bg-chip">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 data-split className={`${H2} lg:sticky lg:top-28 lg:self-start`}>From order to doorstep in four steps.</h2>
            <ol data-steps className="relative flex flex-col gap-4 pl-8">
              <span aria-hidden className="absolute left-0 top-2 bottom-2 w-px bg-ink/10" />
              <span aria-hidden data-steps-line className="absolute left-0 top-2 bottom-2 w-px bg-brand" />
              {STEPS.map(([t, d], i) => (
                <li key={t} data-step className="group flex gap-6 rounded-3xl bg-cream p-7 shadow-sm">
                  <span className="w-8 shrink-0 font-display text-4xl font-semibold text-ink/25 transition-colors duration-500 group-[.is-active]:text-brand">{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-semibold">{t}</h3>
                    <p className="mt-2 text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing and policies */}
        <section id="pricing" className="scroll-mt-20 bg-wood text-cream">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <h2 data-split className={`max-w-2xl ${H2}`}>No surprises at checkout.</h2>
            <p data-reveal className="mt-4 max-w-xl text-cream/70">How the price of every item is made, and what is added on top.</p>
            <div className="mt-10 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              {[
                ["Day's market rate", "Set for each category"],
                ["+", ""],
                ["The shop's markup", "Each shop has its own"],
                ["=", ""],
                ["The price you see", "Shown before you add to cart"],
              ].map(([t, n], i) =>
                n ? (
                  <div key={t} data-reveal className={`rounded-3xl p-7 ${i === 4 ? "bg-gold text-wood" : "border border-cream/15"}`}>
                    <p className="font-display text-2xl font-semibold">{t}</p>
                    <p className={`mt-2 text-sm ${i === 4 ? "text-wood/70" : "text-cream/60"}`}>{n}</p>
                  </div>
                ) : (
                  <span key={i} data-reveal aria-hidden className="flex items-center justify-center font-display text-4xl text-gold">{t}</span>
                ),
              )}
            </div>
            <p data-scramble className="mt-14 text-xs font-semibold uppercase tracking-widest text-gold">On top of your items</p>
            {stats ? (
              <div className="mt-5 grid gap-px overflow-hidden rounded-3xl bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} data-reveal className="bg-wood p-8 transition-colors duration-500 hover:bg-walnut">
                    <p className="font-display text-7xl font-semibold text-gold">
                      <span data-count={s.n} data-prefix={"prefix" in s ? s.prefix : "₹"} data-suffix={"suffix" in s ? s.suffix : ""}>{"suffix" in s ? `${s.n}${s.suffix}` : inr(s.n)}</span>
                    </p>
                    <p className="mt-4 font-semibold">{s.label}</p>
                    <p className="mt-1 text-sm text-cream/60">{s.note}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p data-reveal className="mt-8 text-cream/70">The full bill, with every charge, is shown before you pay.</p>
            )}
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div data-reveal data-tilt className="rounded-3xl border border-cream/15 p-8">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">Changed your mind?</h3>
                <p className="mt-4 text-lg text-cream/80">Cancel for free while the shop has not accepted your order yet. If you had paid, the money goes to your LocalButcher wallet.</p>
              </div>
              <div data-reveal data-tilt className="rounded-3xl border border-cream/15 p-8">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">Using referral credit</h3>
                <p className="mt-4 text-lg text-cream/80">
                  {config
                    ? `Use up to ${inr(config.referralMaxUsageAmount)} of referral credit on any order of ${inr(config.referralMinOrderValue)} or more.`
                    : "Referral credit applies at checkout."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <FAQSection />

        {/* Download */}
        <section id="app" className="scroll-mt-20 px-5 pb-24">
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand px-8 py-20 text-center text-white md:px-16">
            <span aria-hidden data-float className="absolute -left-16 -top-16 -z-10 size-64 rounded-full bg-white/10" />
            <span aria-hidden data-float className="absolute -bottom-24 right-10 -z-10 size-80 rounded-full bg-brand-dark/50" />
            <span aria-hidden data-float className="absolute left-[18%] bottom-10 -z-10 size-24 rounded-full bg-gold/30" />
            <h2 data-split className="mx-auto max-w-2xl font-display text-4xl font-semibold text-balance md:text-6xl">Fresh meat is one tap away.</h2>
            <p data-reveal className="mx-auto mt-5 max-w-md text-white/85">Download the LocalButcher app to order from shops near you.</p>
            {links && (
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <a data-reveal data-magnetic href={links.androidUrl} className="rounded-full bg-white px-8 py-4 font-semibold text-brand transition-colors hover:bg-cream">Get it on Google Play</a>
                <a data-reveal data-magnetic href={links.iosUrl} className="rounded-full border border-white/60 px-8 py-4 font-semibold text-white transition-colors hover:bg-white/10">Download on the App Store</a>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter support={support} />
    </>
  );
}
