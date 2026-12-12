// Support rules. No imports, so `node --test` can load it directly.
export type Thread = {
  id: string;
  threadNumber: number;
  category: string;
  categoryLabel: string;
  status: string;
  orderNumber: number | null;
  lastMessageAt: string;
};
export type Message = { id: string; senderType: "customer" | "admin"; body: string | null; imageUrl: string | null; createdAt: string };

// Same categories as the backend's SupportCategory enum.
export const CATEGORIES: [value: string, label: string][] = [
  ["order_issue", "Problem with my order"],
  ["payment_issue", "Payment problem"],
  ["delivery_issue", "Delivery problem"],
  ["quantity_issue", "Wrong quantity"],
  ["product_quality", "Product quality"],
  ["refund_issue", "Refund"],
  ["account_issue", "Account or login"],
  ["other", "Something else"],
];

// These must name one of the customer's orders; the backend enforces it too.
export const needsOrder = (category: string) => !["account_issue", "other"].includes(category);

export const STATUS_LABEL: Record<string, string> = { open: "Open", in_progress: "In progress", resolved: "Resolved", closed: "Closed" };
