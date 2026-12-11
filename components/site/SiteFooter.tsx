import type { Support } from "@/lib/lb-api";

export default function SiteFooter({ support }: { support: Support | null }) {
  return (
    <footer id="site-footer" className="bg-wood text-cream/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold text-cream">LocalButcher</p>
          <p className="mt-3 max-w-xs text-sm">Fresh meat from your neighbourhood butcher to your kitchen. Never frozen.</p>
        </div>
        <FooterCol title="Explore" links={[["#why", "Why LocalButcher"], ["#categories", "What you can order"], ["#how", "How it works"], ["#pricing", "Pricing and policies"], ["#faq", "FAQ"]]} />
        <FooterCol
          title="Help"
          links={support ? [[`tel:${support.supportPhone.replace(/\s/g, "")}`, support.supportPhone], [`mailto:${support.supportEmail}`, support.supportEmail]] : []}
        />
        <FooterCol title="For butchers" links={[["mailto:partners@localbutcher.in", "partners@localbutcher.in"]]} />
      </div>
      <div className="overflow-hidden px-5">
        <p data-wordmark aria-hidden className="select-none text-center font-display whitespace-nowrap text-[14.6vw] font-semibold leading-[0.85] tracking-tight text-cream/10">LocalButcher</p>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs">© LocalButcher</div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-gold">{title}</p>
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}><a href={href} className="transition-colors hover:text-cream">{label}</a></li>
        ))}
      </ul>
    </div>
  );
}
