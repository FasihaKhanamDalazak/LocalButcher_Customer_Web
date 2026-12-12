// Order status rules. No imports, so `node --test` can load it directly.
export type OrderItem = { productName: string; weightGrams: number; qty: number; totalPrice: number; unit?: string };
export type Order = {
  id: string;
  orderNumber: number;
  status: string;
  paymentStatus: string;
  orderDate: string;
  createdAt: string;
  itemsTotal: number;
  deliveryFee: number;
  handlingFee: number | null;
  gstAmount: number | null;
  couponDiscount: number;
  referralWalletDiscount: number;
  refundWalletDiscount: number;
  totalPaid: number;
  deliveryOtp?: string;
  rating: number | null;
  shop?: { name: string };
  slot?: { startTime: string; endTime: string };
  items: OrderItem[];
};

export const orderNo = (n: number) => `LB-${n}`;

// Same wording as the app's tracking screen.
const LABELS: Record<string, string> = {
  OrderPlaced: "Order placed",
  Accepted: "Accepted by shop",
  Processing: "Being prepared",
  Packed: "Packed",
  OutForDelivery: "Out for delivery",
  Delivered: "Delivered",
  DeliveryFailed: "Delivery failed",
  Cancelled: "Cancelled",
  CancelledByShop: "Cancelled by shop",
  PaymentFailed: "Payment failed",
  RedirectPending: "Needs your reply in the app",
  RedirectAccepted: "Moved to another shop",
  RedirectDeclined: "Redirect declined",
  RedirectExpired: "Redirect expired",
};
export const statusLabel = (s: string) => LABELS[s] ?? s;

export const STEPS = ["OrderPlaced", "Accepted", "Processing", "Packed", "OutForDelivery", "Delivered"];
const ENDED = ["Delivered", "DeliveryFailed", "Cancelled", "CancelledByShop", "PaymentFailed", "RedirectAccepted", "RedirectDeclined", "RedirectExpired"];
export const isOpen = (o: Pick<Order, "status">) => !ENDED.includes(o.status);

// Customers may cancel only before the shop accepts, and only if it was paid for.
export const canCancel = (o: Pick<Order, "status" | "paymentStatus">) => o.status === "OrderPlaced" && o.paymentStatus === "paid";

// Created, but the payment never finished.
export const needsPayment = (o: Pick<Order, "status" | "paymentStatus">) =>
  o.status === "OrderPlaced" && (o.paymentStatus === "pending" || o.paymentStatus === "failed");

export const weightLabel = (g: number) => (g >= 1000 && g % 1000 === 0 ? `${g / 1000} kg` : `${g} g`);
