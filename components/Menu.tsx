"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { lineTotal, WEIGHTS, type Line } from "@/lib/cart";
import { inr } from "@/lib/format";
import type { Product, Shop } from "@/lib/shop-types";
import { useGet } from "@/lib/use-get";

const weightLabel = (w: number) => (w >= 1000 ? `${w / 1000} kg` : `${w} g`);

function ProductRow({ shopId, product: p, open }: { shopId: string; product: Product; open: boolean }) {
  const { lines, add, setQuantity } = useApp();
  const [grams, setGrams] = useState(WEIGHTS[0]);
  const unitType = p.category === "Eggs" ? "pack" : (p.unitType ?? "weight"); // same rule as the app
  const line: Line = {
    shopId, productId: p.productId, name: p.name, unitType, unitPrice: p.todayPrice,
    grams: unitType === "weight" ? grams : 1000, qty: 1,
  };
  const at = lines.findIndex((l) => l.productId === p.productId && l.grams === line.grams);
  const qty = at >= 0 ? lines[at].qty : 0;
  const available = open && p.isInStock;

  function addToCart() {
    if (lines.length && lines[0].shopId !== shopId && !confirm("Your cart has items from another shop. Replace them?")) return;
    add(line);
  }

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex-1">
        <h3 className="font-bold">{p.name}{p.tag && <span className="ml-2 text-sm font-semibold text-brand">{p.tag}</span>}</h3>
        {p.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{p.description}</p>}
        {unitType === "weight" && (
          <div role="group" aria-label={`Weight for ${p.name}`} className="mt-3 flex gap-2">
            {WEIGHTS.map((w) => (
              <button key={w} className="chip" aria-pressed={grams === w} onClick={() => setGrams(w)}>{weightLabel(w)}</button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 sm:w-52 sm:justify-end">
        <p className="text-xl font-extrabold tabular-nums">
          {inr(lineTotal(line))}
          {unitType !== "weight" && <span className="text-sm font-medium text-muted"> / {unitType}</span>}
        </p>
        {!p.isInStock ? (
          <span className="text-sm font-semibold text-muted">Out of stock</span>
        ) : qty > 0 ? (
          <div className="stepper" role="group" aria-label={`${p.name} quantity`}>
            <button aria-label={`Remove one ${p.name}`} onClick={() => setQuantity(at, qty - 1)}>−</button>
            <span aria-live="polite">{qty}</span>
            <button aria-label={`Add one more ${p.name}`} onClick={() => setQuantity(at, qty + 1)}>+</button>
          </div>
        ) : (
          <button className="btn px-6!" disabled={!available} aria-label={`Add ${p.name}`} onClick={addToCart}>Add</button>
        )}
      </div>
    </li>
  );
}

export default function Menu({ shopId }: { shopId: string }) {
  const { lines } = useApp();
  const { data: shop, error, reload } = useGet<Shop>(`/shops/${shopId}`);
  const { data: products, error: menuError, reload: reloadMenu } = useGet<Product[]>(`/shops/${shopId}/catalog`);
  const [category, setCategory] = useState("All");

  if (error || menuError)
    return (
      <div role="alert" className="card flex items-center justify-between gap-3">
        <p>{error || menuError}</p>
        <button className="btn-ghost" onClick={() => { reload(); reloadMenu(); }}>Try again</button>
      </div>
    );
  if (!shop || !products) return <div role="status" aria-label="Loading menu" className="h-48 skeleton rounded-t-3xl rounded-b-lg" />;

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((s, l) => s + lineTotal(l), 0);
  return (
    <>
    <div className="wide grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 lg:max-w-none">
      <div className={`flex flex-col gap-1 rounded-t-3xl rounded-b-lg p-6 pt-12 text-cream ${shop.isOpen ? "bg-brand" : "shutter"}`}>
        <h1 className="text-3xl font-extrabold tracking-tight text-balance">{shop.name}</h1>
        <p className="text-cream/85">
          {shop.area}{shop.rating != null && `, rated ${shop.rating}`}
          <b className="ml-3 rounded-full bg-cream px-3 py-0.5 text-sm text-ink">{shop.isOpen ? "Open" : "Closed now"}</b>
        </p>
      </div>
      <div role="group" aria-label="Categories" className="sticky top-14 z-20 -mx-4 flex gap-2 overflow-x-auto bg-cream px-4 py-3">
        {categories.map((c) => (
          <button key={c} className="chip shrink-0" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      {!products.length && <p className="py-6 text-muted">This shop has no items right now. Try another shop.</p>}
      <ul className="panel">
        {products.filter((p) => category === "All" || p.category === category).map((p) => (
          <ProductRow key={p.productId} shopId={shopId} product={p} open={shop.isOpen} />
        ))}
      </ul>
      </div>
      <aside aria-label="Your cart" className="hidden rounded-xl border border-line bg-white p-5 lg:sticky lg:top-20 lg:block">
        <h2 className="label">Your cart</h2>
        {lines.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Add a cut to start your order.</p>
        ) : (
          <>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {lines.map((l) => (
                <li key={`${l.productId}-${l.grams}`} className="flex justify-between gap-3">
                  <span>{l.name}{l.unitType === "weight" && `, ${weightLabel(l.grams)}`} × {l.qty}</span>
                  <span className="tabular-nums">{inr(lineTotal(l))}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t border-line pt-3 text-lg font-extrabold"><span>Items</span><span className="tabular-nums">{inr(total)}</span></p>
            <Link href="/cart" className="btn mt-4 w-full py-3">Go to cart</Link>
          </>
        )}
      </aside>
    </div>
      {count > 0 && (
        <Link href="/cart" className="sticky bottom-20 flex lg:hidden items-center justify-between rounded-2xl bg-wood px-5 py-4 text-cream shadow-lg md:bottom-4">
          <span>{count} item{count === 1 ? "" : "s"}, <b className="tabular-nums">{inr(total)}</b></span>
          <span className="font-bold">View cart</span>
        </Link>
      )}
    </>
  );
}
