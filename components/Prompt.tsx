import Link from "next/link";

// Full-width, centred message with one clear action. Used when a page needs a login, an address or a shop in range.
export default function Prompt({ title, note, points, href, action }: { title: string; note?: string; points?: string[]; href: string; action: string }) {
  return (
    <div className="stagger flex min-h-[55vh] flex-col items-center justify-center gap-4 py-8 text-center">
      <svg aria-hidden viewBox="0 0 160 120" className="w-40">
        <rect x="20" y="50" width="120" height="62" rx="4" fill="#fff" stroke="#e7dcd5" strokeWidth="2" />
        <rect x="30" y="66" width="30" height="26" rx="3" fill="#f1e8e0" />
        <rect x="100" y="66" width="30" height="26" rx="3" fill="#f1e8e0" />
        <rect x="68" y="72" width="24" height="40" rx="3" fill="#5d3a1a" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${14 + i * 22} 24h22v16a11 11 0 0 1-22 0z`} fill={i % 2 ? "#f1e8e0" : "#c0392b"} />
        ))}
        <rect x="10" y="14" width="140" height="12" rx="3" fill="#ad3024" />
      </svg>
      <h1 className="max-w-md text-3xl font-extrabold tracking-tight text-balance text-walnut md:text-4xl">{title}</h1>
      {note && <p className="max-w-sm text-muted">{note}</p>}
      {points && (
        <ul className="flex flex-wrap justify-center gap-2">
          {points.map((t) => <li key={t} className="rounded-full bg-chip px-4 py-1.5 text-sm font-semibold text-ink">{t}</li>)}
        </ul>
      )}
      <Link href={href} className="btn mt-2 px-10 py-3.5 text-lg">{action}</Link>
    </div>
  );
}
