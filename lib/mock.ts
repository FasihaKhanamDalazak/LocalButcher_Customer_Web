// Fake data for the frontend-first phase. Replaced by backend calls later (see the API Map artifact).
export type Product = { id: string; name: string; category: string; pricePerKg: number };
export type Shop = { id: string; name: string; area: string; rating: number; etaMin: number; open: boolean };
export type Order = { id: string; shopId: string; status: Status; total: number; items: string };

export const STATUSES = ["Placed", "Preparing", "On the way", "Delivered"] as const;
export type Status = (typeof STATUSES)[number];

export const shops: Shop[] = [
  { id: "s1", name: "Sharma Fresh Meats", area: "Indiranagar", rating: 4.6, etaMin: 45, open: true },
  { id: "s2", name: "Al-Noor Butchers", area: "Koramangala", rating: 4.4, etaMin: 55, open: true },
  { id: "s3", name: "Coastal Catch", area: "HSR Layout", rating: 4.7, etaMin: 50, open: false },
];

export const products: Product[] = [
  { id: "p1", name: "Chicken curry cut", category: "Poultry", pricePerKg: 240 },
  { id: "p2", name: "Chicken breast", category: "Poultry", pricePerKg: 320 },
  { id: "p3", name: "Mutton curry cut", category: "Meat", pricePerKg: 850 },
  { id: "p4", name: "Rohu fish", category: "Fish", pricePerKg: 280 },
  { id: "p5", name: "Tiger prawns", category: "Prawns", pricePerKg: 620 },
];

export const weights = [250, 500, 1000];
export const slots = ["Today 6-7 pm", "Today 7-8 pm", "Tomorrow 9-10 am"];
export const coupons: Record<string, number> = { FRESH50: 50, WELCOME100: 100 };
export const addresses = [
  { id: "a1", label: "Home", line: "12, 5th Cross, Indiranagar" },
  { id: "a2", label: "Work", line: "WeWork, Koramangala" },
];
export const orders: Order[] = [
  { id: "ORD1001", shopId: "s1", status: "On the way", total: 380, items: "Chicken curry cut 1 kg" },
  { id: "ORD0998", shopId: "s2", status: "Delivered", total: 925, items: "Mutton curry cut 1 kg" },
];

export const inr = (n: number) => `₹${Math.round(n)}`;
export const priceFor = (p: Product, grams: number) => (p.pricePerKg * grams) / 1000;
