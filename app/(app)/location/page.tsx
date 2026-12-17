"use client";

import Link from "next/link";
import LoginPrompt from "@/components/LoginPrompt";
import { useState, type FormEvent } from "react";
import { useAddresses } from "@/lib/addresses";
import { api } from "@/lib/api";
import { useApp } from "@/lib/app-state";

type Pin = { latitude: number; longitude: number; accuracy: number };

export default function Location() {
  const { loggedIn, setAddressId } = useApp();
  const { list, selected, error, setError, load } = useAddresses();
  const [pin, setPin] = useState<Pin>();
  const [busy, setBusy] = useState(false);

  if (!loggedIn) return <LoginPrompt to="see your addresses" />;

  function locate() {
    setError("");
    if (!navigator.geolocation) return setError("This browser can't share your location.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setPin({ latitude: coords.latitude, longitude: coords.longitude, accuracy: Math.round(coords.accuracy) }),
      () => setError("We couldn't get your location. Allow location access and try again."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pin) return setError("Tap “Use my current location” first.");
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name)).trim();
    run(async () => {
      const saved = await api<{ id: string }>("/customer/addresses", {
        method: "POST",
        body: JSON.stringify({
          label: text("label"),
          addressLine1: text("addressLine1"),
          landmark: text("landmark") || undefined,
          latitude: pin.latitude,
          longitude: pin.longitude,
        }),
      });
      setAddressId(saved.id);
      setPin(undefined);
      form.reset();
    });
  }

  return (
    <>
      <h1 className="page-title">Deliver to</h1>
      {error && <p role="alert" className="notice">{error}</p>}
      {!list && !error && <div role="status" aria-label="Loading addresses" className="h-24 animate-pulse rounded-xl bg-chip" />}
      {list?.length === 0 && <p className="text-muted">No saved addresses yet. Add one below.</p>}
      {list?.map((a) => (
        <div key={a.id} className={`flex items-start gap-3 rounded-xl border bg-white p-4 ${selected?.id === a.id ? "border-brand ring-1 ring-brand" : "border-line"}`}>
          <label className="flex flex-1 gap-3">
            <input type="radio" name="addr" className="mt-1 accent-brand" checked={selected?.id === a.id} onChange={() => setAddressId(a.id)} />
            <span><b>{a.label}</b><br />{a.addressLine1}{a.landmark && `, ${a.landmark}`}</span>
          </label>
          <button className="text-sm font-semibold text-brand hover:underline" disabled={busy} aria-label={`Delete ${a.label} address`}
            onClick={() => confirm("Delete this address?") && run(() => api(`/customer/addresses/${a.id}`, { method: "DELETE" }))}>
            Delete
          </button>
        </div>
      ))}
      {selected && <Link href="/shops" className="btn py-3.5 text-lg">Deliver here</Link>}

      <form className="card flex flex-col gap-2" onSubmit={save}>
        <h2 className="label">Add an address</h2>
        <p className="text-sm text-muted">Be at the delivery spot when you add it.</p>
        <button type="button" className="btn-ghost" onClick={locate}>Use my current location</button>
        {pin && <p role="status" className="text-sm text-muted">Location captured, accurate to about {pin.accuracy} m.</p>}
        <label className="flex flex-col gap-1 text-sm">
          Save as
          <select name="label" className="field"><option>Home</option><option>Work</option><option>Other</option></select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Flat, building and street
          <input name="addressLine1" className="field" required autoComplete="street-address" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Landmark (optional)
          <input name="landmark" className="field" />
        </label>
        <button className="btn" disabled={busy}>Save address</button>
      </form>
    </>
  );
}
