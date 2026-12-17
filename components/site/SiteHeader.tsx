import Link from "next/link";

const nav = [
  ["#categories", "What you can order"],
  ["#how", "How it works"],
  ["#why", "Why LocalButcher"],
  ["#pricing", "Pricing and policies"],
  ["#faq", "FAQ"],
];

export default function SiteHeader() {
  return (
    <header data-header className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-8 px-5 py-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight text-brand">LocalButcher</Link>
        <nav className="hidden flex-1 gap-7 text-sm md:flex">
          {nav.map(([href, label]) => (
            <a key={href} href={href} className="group relative text-ink/80 transition-colors hover:text-brand">{label}<span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" /></a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <a href="#app" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand sm:block">Get the app</a>
          <Link href="/shops" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark">Order now</Link>
        </div>
      </div>
    </header>
  );
}
