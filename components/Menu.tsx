"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { lineTotal, WEIGHTS, type Line } from "@/lib/cart";
import { inr } from "@/lib/format";
import type { Product, Shop } from "@/lib/shop-types";
import { useGet } from "@/lib/use-get";

const chip = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? "border-brand bg-brand text-white" : "border-line"}`;

function ProductCard({ shopId, product: p, open }: { shopId: string; product: Product; open: boolean }) {
  const { lines, add } = useApp();
  const [grams, setGrams] = useState(WEIGHTS[0]);
  const unitType = p.category === "Eggs" ? "pack" : (p.unitType ?? "weight"); // same rule as the app
  const line: Line = {
    shopId, productId: p.productId, name: p.name, unitType, unitPrice: p.todayPrice,
    grams: unitType === "weight" ? grams : 1000, qty: 1,
  };
  const inCart = lines.filter((l) => l.productId === p.productId).reduce((n, l) => n + l.qty, 0);
  const available = open && p.isInStock;

  function addToCart() {
    if (lines.length && lines[0].shopId !== shopId && !confirm("Your cart has items from another shop. Replace them?")) return;
    add(line);
  }

  return (
    <div className="flex flex-col gap-2 rounded border border-line bg-white p-3">
      <p>
        <span aria-hidden>{p.icon} </span><b>{p.name}</b> {p.tag && <span className="text-sm text-gold">{p.tag}</span>}
      </p>
      {p.description && <p className="text-sm text-muted">{p.description}</p>}
      {unitType === "weight" && (
        <div className="flex gap-2">
          {WEIGHTS.map((w) => (
            <button key={w} className={chip(grams === w)} aria-pressed={grams === w} onClick={() => setGrams(w)}>
              {w >= 1000 ? `${w / 1000} kg` : `${w} g`}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between">
        <b>{inr(lineTotal(line))}{unitType !== "weight" && ` / ${unitType}`}</b>
        <button className="rounded bg-brand px-4 py-1 text-white disabled:opacity-40" disabled={!available}
          aria-label={`Add ${p.name}`} onClick={addToCart}>
          {!p.isInStock ? "Out of stock" : inCart ? `Add (${inCart} in cart)` : "Add"}
        </button>
      </div>
    </div>
  );
}

export default function Menu({ shopId }: { shopId: string }) {
  const { lines } = useApp();
  const { data: shop, error } = useGet<Shop>(`/shops/${shopId}`);
  const { data: products, error: menuError } = useGet<Product[]>(`/shops/${shopId}/catalog`);
  const [category, setCategory] = useState("All");

  if (error || menuError) return <p role="alert" className="text-brand">{error || menuError}</p>;
  if (!shop || !products) return <p>Loading…</p>;

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  return (
    <>
      <h1 className="text-xl font-bold">{shop.name}</h1>
      <p className="text-sm text-muted">{shop.area}{shop.rating != null && ` · ★ ${shop.rating}`} · {shop.isOpen ? "Open" : "Closed"}</p>
      <div className="sticky top-0 flex flex-wrap gap-2 bg-cream py-2">
        {categories.map((c) => (
          <button key={c} className={chip(category === c)} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      {!products.length && <p>This shop has no items right now.</p>}
      {products.filter((p) => category === "All" || p.category === category).map((p) => (
        <ProductCard key={p.productId} shopId={shopId} product={p} open={shop.isOpen} />
      ))}
      {lines.length > 0 && (
        <Link href="/cart" className="sticky bottom-3 rounded bg-walnut p-3 text-center text-white">
          View cart · {inr(lines.reduce((s, l) => s + lineTotal(l), 0))}
        </Link>
      )}
    </>
  );
}
