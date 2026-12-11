import Link from "next/link";

const nav = [
  ["#why", "Why LocalButcher"],
  ["#categories", "What you can order"],
  ["#how", "How it works"],
  ["#pricing", "Pricing and policies"],
  ["#faq", "FAQ"],
];

export default function SiteHeader() {
  return (
    <header data-header className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-8 px-5 py-4">
        <Link href="/" className="font-display text-2xl font-semibold text-brand">LocalButcher</Link>
        <nav className="hidden flex-1 gap-7 text-sm md:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="group relative text-ink/80 transition-colors hover:text-brand">{label}<span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" /></a>
          ))}
        </nav>
        <a href="#app" data-magnetic className="ml-auto rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark md:ml-0">
          Get the app
        </a>
      </div>
    </header>
  );
}
