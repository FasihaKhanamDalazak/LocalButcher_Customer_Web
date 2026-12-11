import Link from "next/link";
import { shops } from "@/lib/mock";

export default function Shops() {
  return (
    <>
      <h1 className="text-xl font-bold">Shops near you</h1>
      {shops.map((s) => (
        <Link key={s.id} href={`/shop/${s.id}`} className="rounded border border-line bg-white p-3">
          <b>{s.name}</b> {!s.open && <span className="text-sm text-muted">(Closed)</span>}
          <br /><span className="text-sm text-muted">{s.area} · ★ {s.rating} · {s.etaMin} min</span>
        </Link>
      ))}
    </>
  );
}
