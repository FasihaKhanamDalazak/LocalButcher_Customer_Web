// Cart rules and storage. No imports, so `node --test` can load it directly.
export type UnitType = "weight" | "pack" | "piece";
export type Line = {
  shopId: string;
  productId: string;
  name: string;
  unitType: UnitType;
  unitPrice: number; // ₹ per kg for weight items, else per pack or piece
  grams: number; // packs and pieces are always 1000, as the app sends them
  qty: number;
};

export const WEIGHTS = [500, 750, 1000]; // backend WEIGHT_OPTIONS_G

// Display only. The server prices the order at checkout.
export const lineTotal = (l: Line) => Math.round(((l.unitPrice * l.grams) / 1000) * l.qty * 100) / 100;

const same = (a: Line, b: Line) => a.productId === b.productId && a.grams === b.grams;

// One shop per cart, like the app: an item from another shop replaces the cart.
export function addLine(lines: Line[], line: Line): Line[] {
  const cur = lines.filter((l) => l.shopId === line.shopId);
  return cur.some((l) => same(l, line))
    ? cur.map((l) => (same(l, line) ? { ...line, qty: l.qty + line.qty } : l))
    : [...cur, line];
}

export const setQty = (lines: Line[], i: number, qty: number) =>
  qty < 1 ? lines.filter((_, k) => k !== i) : lines.map((l, k) => (k === i ? { ...l, qty } : l));

const KEY = "lb_cart";
const EMPTY: Line[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let parsed = EMPTY;

export function readCart(): Line[] {
  const next = localStorage.getItem(KEY);
  if (next !== raw) {
    raw = next;
    try {
      const value = JSON.parse(next ?? "[]");
      parsed = Array.isArray(value) ? value : EMPTY;
    } catch {
      parsed = EMPTY;
    }
  }
  return parsed;
}

export const emptyCart = () => EMPTY;

export function writeCart(lines: Line[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((l) => l());
}

export function subscribeCart(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
