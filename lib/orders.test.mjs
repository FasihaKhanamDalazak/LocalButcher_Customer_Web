import assert from "node:assert/strict";
import { test } from "node:test";
import { canCancel, isOpen, needsPayment, statusLabel, weightLabel } from "./orders.ts";

test("cancel only before the shop accepts, and only when paid", () => {
  assert.equal(canCancel({ status: "OrderPlaced", paymentStatus: "paid" }), true);
  assert.equal(canCancel({ status: "Accepted", paymentStatus: "paid" }), false);
  assert.equal(canCancel({ status: "OrderPlaced", paymentStatus: "pending" }), false);
});

test("an unfinished payment is offered a way to pay", () => {
  assert.equal(needsPayment({ status: "OrderPlaced", paymentStatus: "pending" }), true);
  assert.equal(needsPayment({ status: "OrderPlaced", paymentStatus: "paid" }), false);
});

test("finished orders stop being tracked", () => {
  assert.equal(isOpen({ status: "OutForDelivery" }), true);
  assert.equal(isOpen({ status: "Delivered" }), false);
  assert.equal(isOpen({ status: "CancelledByShop" }), false);
});

test("labels", () => {
  assert.equal(statusLabel("OutForDelivery"), "Out for delivery");
  assert.equal(statusLabel("SomethingNew"), "SomethingNew");
  assert.equal(weightLabel(750), "750 g");
  assert.equal(weightLabel(1000), "1 kg");
});
