"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/lib/app-state";
import { inr, priceFor, weights, type Product } from "@/lib/mock";

export default function AddToCart({ shopId, product }: { shopId: string; product: Product }) {
  const router = useRouter();
  const { add } = useApp();
  const [grams, setGrams] = useState(500);
  return (
    <>
      <h1 className="text-xl font-bold">{product.name}</h1>
      <div className="flex gap-2">
        {weights.map((w) => (
          <button key={w} onClick={() => setGrams(w)}
            className={`rounded-full border px-3 py-1 text-sm ${grams === w ? "border-brand bg-brand text-white" : "border-line"}`}>
            {w >= 1000 ? `${w / 1000} kg` : `${w} g`}
          </button>
        ))}
      </div>
      <p>Price: <b>{inr(priceFor(product, grams))}</b></p>
      <button className="rounded bg-brand p-2 text-white"
        onClick={() => { add({ shopId, productId: product.id, grams }); router.push("/cart"); }}>
        Add to cart
      </button>
    </>
  );
}
