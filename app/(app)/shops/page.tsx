"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAddresses } from "@/lib/addresses";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";
import type { Shop } from "@/lib/shop-types";
import { useGet } from "@/lib/use-get";

export default function Shops() {
  const { loggedIn } = useApp();
  const { list, selected, error: addressError } = useAddresses();
  const { data: shops, error } = useGet<Shop[]>(selected && `/shops?lat=${selected.latitude}&lng=${selected.longitude}`);

  const none = shops?.length === 0;
  useEffect(() => {
    // Tells admin where there is demand but no shop. Best effort.
    if (none && selected)
      api("/shops/coverage-gap", { method: "POST", body: JSON.stringify({ lat: selected.latitude, lng: selected.longitude }) }).catch(() => {});
  }, [none, selected]);

  if (!loggedIn) return <p><Link href="/login" className="underline">Log in</Link> to see shops near you.</p>;
  if (list?.length === 0) return <p><Link href="/location" className="underline">Add an address</Link> to see shops near you.</p>;

  return (
    <>
      <h1 className="text-xl font-bold">Shops near you</h1>
      {selected && <Link href="/location" className="text-sm text-muted underline">Delivering to {selected.label}: {selected.addressLine1}</Link>}
      {(addressError || error) && <p role="alert" className="text-brand">{addressError || error}</p>}
      {!shops && !addressError && !error && <p>Loading…</p>}
      {none && <p>No shop delivers to this address yet. We have noted your area.</p>}
      {shops?.map((s) => (
        <Link key={s.id} href={`/shop/${s.id}`} className="rounded border border-line bg-white p-3">
          <b>{s.name}</b> {!s.isOpen && <span className="text-sm text-muted">(Closed)</span>}
          <br />
          <span className="text-sm text-muted">
            {s.area}{s.rating != null && ` · ★ ${s.rating}`}{s.distance != null && ` · ${s.distance} km`}
          </span>
        </Link>
      ))}
    </>
  );
}
