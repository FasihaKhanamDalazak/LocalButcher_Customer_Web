import assert from "node:assert/strict";
import { test } from "node:test";
import { openSlots, quoteBlocker, toItems } from "./checkout.ts";

test("order items use the backend's field names", () => {
  assert.deepEqual(toItems([{ productId: "p", qty: 2, grams: 750, name: "x" }]), [{ productId: "p", qty: 2, weightGrams: 750 }]);
});

test("slots past their cut-off are hidden", () => {
  const slot = (id, orderCutoffAt) => ({ id, orderCutoffAt });
  const now = Date.parse("2026-12-11T05:00:00Z");
  assert.deepEqual(openSlots([slot("a", "2026-12-11T04:15:00Z"), slot("b", "2026-12-11T06:00:00Z")], now).map((s) => s.id), ["b"]);
});

test("a bill with a problem can't be ordered", () => {
  const quote = (notes) => ({ notes: { unavailableProductIds: [], ...notes } });
  assert.equal(quoteBlocker(quote({})), "");
  assert.match(quoteBlocker(quote({ belowMinimumOrderValue: 200 })), /200/);
  assert.match(quoteBlocker(quote({ unavailableProductIds: ["p"] })), /no longer available/);
  assert.equal(quoteBlocker(quote({ couponError: "Expired" })), "Expired");
});
