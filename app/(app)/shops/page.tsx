"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAddresses } from "@/lib/addresses";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import { openSlots, type Slot } from "@/lib/checkout";
import { clock, countdown } from "@/lib/format";
import type { Shop } from "@/lib/shop-types";
import { useGet } from "@/lib/use-get";
import { useNow } from "@/lib/use-now";

export default function Shops() {
  const { loggedIn } = useApp();
  const { list, selected, error: addressError, load } = useAddresses();
  const { data: shops, error, reload } = useGet<Shop[]>(selected && `/shops?lat=${selected.latitude}&lng=${selected.longitude}`);

  const none = shops?.length === 0;
  useEffect(() => {
    // Tells admin where there is demand but no shop. Best effort.
    if (none && selected)
      api("/shops/coverage-gap", { method: "POST", body: JSON.stringify({ lat: selected.latitude, lng: selected.longitude }) }).catch(() => {});
  }, [none, selected]);

  if (!loggedIn) return <Prompt title="Find butchers near you" note="Log in with your mobile number to see the shops that deliver to you." points={["Shops that deliver to your address", "The exact price before you add anything", "Your delivery slot, picked by you"]} href="/login" action="Log in" />;
  if (list?.length === 0) return <Prompt title="Where should we deliver?" note="Add your address to see the butchers near you." href="/location" action="Add an address" />;

  const failed = addressError || error;
  return (
    <div className="wide flex flex-col gap-5">
      {selected && (
        <Link href="/location" className="group flex items-baseline gap-2 text-sm">
          <span className="shrink-0 text-muted">Deliver to</span>
          <b className="truncate">{selected.label}, {selected.addressLine1}</b>
          <span className="shrink-0 font-semibold text-brand group-hover:underline">Change</span>
        </Link>
      )}
      <h1 className="page-title">Butchers near you</h1>
      <NextSlot />

      {failed && (
        <div role="alert" className="card flex items-center justify-between gap-3">
          <p>{failed}</p>
          <button className="btn-ghost" onClick={() => (addressError ? load() : reload())}>Try again</button>
        </div>
      )}
      {!shops && !failed && (
        <div role="status" aria-label="Loading shops" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-52 skeleton rounded-t-3xl rounded-b-lg" />)}
        </div>
      )}
      {none && <Prompt title="No butcher delivers to this address yet" href="/location" action="Try another address" note="We have noted your area." />}

      <ul className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shops?.map((s) => (
          <li key={s.id}>
            <Link href={`/shop/${s.id}`} className="group flex h-full flex-col overflow-hidden rounded-t-3xl rounded-b-lg border border-line bg-white">
              <span className={`flex min-h-36 flex-1 flex-col justify-end gap-1 p-5 text-cream ${s.isOpen ? "bg-brand transition-colors group-hover:bg-brand-dark" : "shutter"}`}>
                <span className="text-2xl font-extrabold leading-tight tracking-tight text-balance">{s.name}</span>
                <span className="text-sm text-cream/85">{s.area}</span>
              </span>
              <span className="flex items-center gap-4 px-5 py-3 text-sm text-muted">
                {s.rating != null && <span aria-label={`Rated ${s.rating}`}>★ <b className="text-ink">{s.rating}</b></span>}
                {s.distance != null && <span>{s.distance} km</span>}
                <span className={`ml-auto font-bold ${s.isOpen ? "text-brand" : "text-walnut"}`}>{s.isOpen ? "See cuts" : "Closed now"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The next real ordering deadline. Stays hidden if slots can't be read; checkout shows them anyway.
function NextSlot() {
  const now = useNow();
  const { data } = useGet<Slot[]>("/slots");
  const next = now ? openSlots(data ?? [], now * 1000).sort((a, b) => Date.parse(a.orderCutoffAt) - Date.parse(b.orderCutoffAt))[0] : undefined;
  if (!next) return null;
  const left = Date.parse(next.orderCutoffAt) / 1000 - now;
  return (
    <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-wood px-5 py-4 text-cream">
      <span>Next delivery <b className="whitespace-nowrap">{clock(next.startTime)} to {clock(next.endTime)}</b></span>
      <span className="text-sm text-cream/80">Order within <b className="text-base tabular-nums text-cream">{countdown(left)}</b></span>
    </p>
  );
}

function Prompt({ title, note, points, href, action }: { title: string; note?: string; points?: string[]; href: string; action: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="rounded-t-3xl bg-brand p-6 pt-12 text-cream">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance">{title}</h1>
        {note && <p className="mt-1 text-cream/85">{note}</p>}
      </div>
      <div className="flex flex-col gap-5 p-6">
        {points && (
          <ul className="flex flex-col gap-2 font-semibold text-ink">
            {points.map((t) => (
              <li key={t} className="flex items-center gap-3"><span aria-hidden className="size-2 shrink-0 rounded-full bg-brand" />{t}</li>
            ))}
          </ul>
        )}
        <Link href={href} className="btn self-start px-8 py-3">{action}</Link>
      </div>
      <div aria-hidden className="shutter h-3" />
    </div>
  );
}
