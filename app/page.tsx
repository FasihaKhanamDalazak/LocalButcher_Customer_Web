import Image from "next/image";
import Link from "next/link";
import FAQSection from "@/components/site/FAQSection";
import HeroLive from "@/components/site/HeroLive";
import Motion from "@/components/site/Motion";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { inr } from "@/lib/format";
import { getHomeData } from "@/lib/lb-api";

// Categories and item names come from the backend: MEAT_CATEGORIES, WEIGHT_OPTIONS_G and the product catalog seed.
const CATEGORIES = [
  { name: "Poultry", img: "/images/chicken_hero.png", tile: "bg-wood", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Chicken Curry Cut", "Chicken Boneless", "Chicken Drumsticks", "Chicken Wings", "Chicken Keema"] },
  { name: "Meat", img: "", tile: "bg-walnut", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Mutton Curry Cut", "Mutton Boneless", "Mutton Chops", "Mutton Keema", "Mutton Liver"] },
  { name: "Seafood", img: "/images/fish_hero.png", tile: "bg-wood", sold: "By weight: 500 g, 750 g or 1 kg", items: ["Rohu Fish", "Catla Fish", "Prawns Medium", "Prawns Tiger", "Crab"] },
  { name: "Eggs", img: "", tile: "bg-brand", sold: "By the pack: 6, 12 or 30", items: ["Eggs 6-Pack", "Eggs 12-Pack", "Eggs 30-Tray", "Country Eggs 6-Pack"] },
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

const HERO: [string, string][] = [["/images/chicken_hero.png", "Chicken"], ["/images/fish_hero.png", "Fish"], ["/images/prawns_hero.jpeg", "Prawns"]];
const TICKER = CATEGORIES.flatMap((c) => c.items);

const STEPS = [
  ["Set your location", "We show the shops that deliver to your address. If none cover you yet, we note your area for our expansion list."],
  ["Choose a shop and your cuts", "Every shop sets its own prices, and you see the exact price before you add anything. Weight items come in 500 g, 750 g or 1 kg."],
  ["Pick a delivery window and pay", "Choose the window that suits you and pay online. Wallet balance and referral credit apply at checkout."],
  ["Follow it to your door", "Your order moves from placed to accepted to delivered, and you can see each step as it happens."],
];

const H2 = "text-3xl font-extrabold tracking-tight text-balance md:text-5xl";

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
        {/* Hero: what it is, a way in, and the three real product photos taking turns. */}
        <section className="relative isolate overflow-hidden bg-wood text-cream">
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "radial-gradient(900px circle at 78% 40%, rgba(192,57,43,0.28), transparent 60%)" }} />
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 py-14 lg:min-h-[640px] lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div className="min-w-0">
              <h1 className="rise text-[clamp(2.5rem,5.6vw,4.75rem)] font-extrabold leading-[1.05] tracking-tight text-balance">
                Fresh meat from the butcher down your street.
              </h1>
              <p className="rise mt-6 max-w-md text-lg text-cream/80" style={{ "--d": "0.12s" } as React.CSSProperties}>
                Chicken, mutton, seafood and eggs, cut to order and delivered in the window you choose. Never frozen.
              </p>
              <Link href="/shops" className="rise group mt-8 flex max-w-xl items-center gap-3 rounded-2xl bg-white p-2 pl-5 text-ink shadow-2xl" style={{ "--d": "0.24s" } as React.CSSProperties}>
                <span aria-hidden className="pulse-ring size-2.5 shrink-0 rounded-full bg-brand" />
                <span className="flex-1 truncate text-muted">Choose your delivery address</span>
                <span className="rounded-xl bg-brand px-5 py-3 font-bold text-white transition-colors group-hover:bg-brand-dark">Find butchers</span>
              </Link>
              <div className="rise mt-6" style={{ "--d": "0.36s" } as React.CSSProperties}><HeroLive slots={slots} /></div>
            </div>
            <div className="rise relative aspect-[4/3] overflow-hidden rounded-t-[2.5rem] rounded-b-2xl bg-wood shadow-2xl ring-1 ring-cream/10" style={{ "--d": "0.2s" } as React.CSSProperties}>
              {HERO.map(([src, label], i) => (
                <div key={src} className="absolute inset-0 opacity-0 [animation:cross_15s_infinite] motion-reduce:first:opacity-100" style={{ animationDelay: `${i * 5}s` }}>
                  <Image src={src} alt="" fill priority={i === 0} sizes="(min-width:1024px) 560px, 100vw" className="object-cover object-[78%_50%] [animation:drift_15s_ease-out_infinite_alternate]" />
                  <span className="absolute bottom-4 left-4 rounded-full bg-wood/70 px-4 py-1.5 text-sm font-bold backdrop-blur">{label}</span>
                </div>
              ))}
            </div>
          </div>
          {/* A slow ticker of what is on the menu. Decorative, so hidden from screen readers. */}
          <div aria-hidden className="overflow-hidden border-t border-cream/10 bg-brand py-3 text-sm font-semibold">
            <div className="flex w-max [animation:marquee_40s_linear_infinite] hover:[animation-play-state:paused]">
              {[0, 1].map((k) => (
                <ul key={k} className="flex shrink-0 items-center">
                  {TICKER.map((t) => <li key={t} className="flex items-center whitespace-nowrap px-5">{t}<span className="ml-10 size-1.5 rounded-full bg-cream/60" /></li>)}
                </ul>
              ))}
            </div>
          </div>
        </section>

        {/* Categories lead straight into the shops */}
        <section id="categories" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
          <h2 data-split className={`max-w-2xl ${H2}`}>What are you cooking today?</h2>
          <p data-reveal className="mt-3 max-w-xl text-muted">Prices differ from shop to shop, so you see them inside each shop.</p>
          <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <li key={c.name} data-reveal>
                <Link href="/shops" className={`group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-t-3xl rounded-b-lg p-5 text-cream ${c.tile}`}>
                  {c.img && <Image src={c.img} alt="" fill sizes="(min-width:1024px) 280px, 50vw" className="-z-10 object-cover object-[72%_50%] transition-transform duration-500 group-hover:scale-105" />}
                  <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="text-2xl font-extrabold tracking-tight">{c.name}</span>
                  <span className="text-sm text-cream/85">{c.sold}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works: a real sequence, so the numbers stay */}
        <section id="how" className="scroll-mt-20 bg-chip">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 data-split className={`max-w-2xl ${H2}`}>From order to doorstep in four steps.</h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-4">
              {STEPS.map(([t, d], i) => (
                <li key={t} data-reveal className="rounded-xl border border-line bg-white p-6">
                  <span className="flex size-9 items-center justify-center rounded-full bg-brand font-extrabold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-extrabold">{t}</h3>
                  <p className="mt-2 text-sm text-muted">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Why LocalButcher */}
        <section id="why" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
          <h2 data-split className={`max-w-3xl ${H2}`}>Local shops. Honest prices. Fresh meat.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <article key={w.title} data-reveal className="rounded-xl border border-line border-l-8 border-l-brand bg-white p-6">
                <h3 className="text-xl font-extrabold text-balance">{w.title}</h3>
                <p className="mt-3 text-muted">{w.body}</p>
              </article>
            ))}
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
                    <p className="text-2xl font-semibold">{t}</p>
                    <p className={`mt-2 text-sm ${i === 4 ? "text-wood/70" : "text-cream/60"}`}>{n}</p>
                  </div>
                ) : (
                  <span key={i} data-reveal aria-hidden className="flex items-center justify-center text-4xl text-gold">{t}</span>
                ),
              )}
            </div>
            <h3 className="mt-14 text-xl font-extrabold text-gold">On top of your items</h3>
            {stats ? (
              <div className="mt-5 grid gap-px overflow-hidden rounded-3xl bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} data-reveal className="bg-wood p-8 transition-colors duration-500 hover:bg-walnut">
                    <p className="text-7xl font-semibold text-gold">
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
                <h3 className="text-lg font-extrabold text-gold">Changed your mind?</h3>
                <p className="mt-4 text-lg text-cream/80">Cancel for free while the shop has not accepted your order yet. If you had paid, the money goes to your LocalButcher wallet.</p>
              </div>
              <div data-reveal data-tilt className="rounded-3xl border border-cream/15 p-8">
                <h3 className="text-lg font-extrabold text-gold">Using referral credit</h3>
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
        <section id="app" className="scroll-mt-20 px-5 py-20">
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand px-8 py-20 text-center text-white md:px-16">
            <span aria-hidden data-float className="absolute -left-16 -top-16 -z-10 size-64 rounded-full bg-white/10" />
            <span aria-hidden data-float className="absolute -bottom-24 right-10 -z-10 size-80 rounded-full bg-brand-dark/50" />
            <span aria-hidden data-float className="absolute left-[18%] bottom-10 -z-10 size-24 rounded-full bg-gold/30" />
            <h2 data-split className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight text-balance md:text-6xl">Fresh meat is one tap away.</h2>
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
