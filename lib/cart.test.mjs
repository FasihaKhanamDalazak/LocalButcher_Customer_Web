import assert from "node:assert/strict";
import { test } from "node:test";
import { addLine, lineTotal, setQty } from "./cart.ts";

const line = (over = {}) => ({ shopId: "s1", productId: "p1", name: "x", unitType: "weight", unitPrice: 276, grams: 500, qty: 1, ...over });

test("same product and weight adds up, another weight is its own line", () => {
  const cart = addLine(addLine([], line()), line());
  assert.equal(cart.length, 1);
  assert.equal(cart[0].qty, 2);
  assert.equal(addLine(cart, line({ grams: 750 })).length, 2);
});

test("another shop replaces the cart", () => {
  assert.deepEqual(addLine([line()], line({ shopId: "s2" })), [line({ shopId: "s2" })]);
});

test("quantity zero removes the line", () => {
  assert.deepEqual(setQty([line()], 0, 0), []);
});

test("line total", () => {
  assert.equal(lineTotal(line({ grams: 750, qty: 2 })), 414);
});
