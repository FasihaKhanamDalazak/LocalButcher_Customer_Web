"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Line = { shopId: string; productId: string; grams: number };
type State = {
  lines: Line[];
  add: (l: Line) => void;
  remove: (i: number) => void;
  clear: () => void;
  addressId: string;
  setAddressId: (id: string) => void;
  loggedIn: boolean;
  setLoggedIn: (v: boolean) => void;
};

const Ctx = createContext<State | null>(null);

// shortcut: in-memory only, a reload empties the cart. Add localStorage when the real cart phase starts.
export function AppState({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [addressId, setAddressId] = useState("a1");
  const [loggedIn, setLoggedIn] = useState(false);
  const add = (l: Line) =>
    // one shop per cart, like the app: a different shop replaces the cart
    setLines((cur) => (cur.length && cur[0].shopId !== l.shopId ? [l] : [...cur, l]));
  const remove = (i: number) => setLines((cur) => cur.filter((_, k) => k !== i));
  const clear = () => setLines([]);
  return (
    <Ctx.Provider value={{ lines, add, remove, clear, addressId, setAddressId, loggedIn, setLoggedIn }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <AppState>");
  return v;
}
