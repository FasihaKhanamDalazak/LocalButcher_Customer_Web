import type { UnitType } from "./cart";

export type Shop = { id: string; name: string; area: string; city: string; isOpen: boolean; rating: number | null; distance?: number };
export type Product = {
  productId: string;
  name: string;
  category: string;
  description: string | null;
  icon: string | null;
  tag: string | null;
  unitType?: UnitType;
  todayPrice: number;
  isInStock: boolean;
};
