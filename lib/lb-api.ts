import { cacheLife } from "next/cache";

// Public, unauthenticated LocalButcher endpoints. Same API the customer app uses.
const BASE = process.env.LB_API_URL ?? "https://api.localbutcher.in/api/v1";

export type Config = {
  deliveryFee: number;
  deliveryFeeWaived: boolean;
  freeDeliveryThreshold: number;
  handlingFee: number;
  handlingFeeWaived: boolean;
  gstPercent: number;
  gstWaived: boolean;
  referralBonusAmount: number;
  referralMaxUsageAmount: number;
  referralMinOrderValue: number;
  orderWindowStart: string | null;
  orderWindowEnd: string | null;
};
export type Slot = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  orderWindowStart: string;
  orderCutoffTime: string;
  isActive: boolean;
  displayOrder: number;
};
export type AppLinks = { androidUrl: string; iosUrl: string };
export type Support = { supportPhone: string; supportEmail: string };

// A failed call returns null and the page hides that block. Nothing is invented as a fallback.
async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`);
    if (!res.ok) return null;
    return ((await res.json()) as { data: T }).data;
  } catch {
    return null;
  }
}

export async function getHomeData() {
  "use cache";
  cacheLife("minutes");
  const [config, slots, links, support] = await Promise.all([
    get<Config>("/checkout-config"),
    get<Slot[]>("/slots"),
    get<AppLinks>("/app-links"),
    get<Support>("/support-contact"),
  ]);
  return {
    config,
    slots: (slots ?? []).filter((s) => s.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    links,
    support,
  };
}
