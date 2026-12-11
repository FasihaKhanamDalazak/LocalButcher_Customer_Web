// Checkout rules. Type-only imports, so `node --test` can load it directly.
import type { Line } from "./cart";

export type Slot = { id: string; name: string; startTime: string; endTime: string; orderCutoffAt: string };

export type Quote = {
  itemsTotal: number;
  deliveryFee: number;
  handlingFee: number;
  gstAmount: number;
  couponDiscount: number;
  referralWalletDiscount: number;
  refundWalletDiscount: number;
  totalPaid: number;
  notes: { unavailableProductIds: string[]; belowMinimumOrderValue?: number; couponError?: string; referralMinOrderValue?: number };
};

export const toItems = (lines: Line[]) => lines.map((l) => ({ productId: l.productId, qty: l.qty, weightGrams: l.grams }));

// shortcut: uses the device clock. The server rejects a closed slot anyway.
export const openSlots = (slots: Slot[], now: number) => slots.filter((s) => Date.parse(s.orderCutoffAt) > now);

// Why this bill can't be ordered yet, or "" if it can.
export function quoteBlocker({ notes }: Quote) {
  if (notes.unavailableProductIds.length) return "Some items are no longer available. Remove them from your cart.";
  if (notes.belowMinimumOrderValue) return `Minimum order is ₹${notes.belowMinimumOrderValue}.`;
  return notes.couponError ?? "";
}
