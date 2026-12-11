"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { hasSession, subscribeAuth } from "./api";
import { addLine, emptyCart, readCart, setQty, subscribeCart, writeCart, type Line } from "./cart";

type State = {
  lines: Line[];
  add: (l: Line) => void;
  setQuantity: (i: number, qty: number) => void;
  clear: () => void;
  addressId: string;
  setAddressId: (id: string) => void;
  loggedIn: boolean;
};

const Ctx = createContext<State | null>(null);

export function AppState({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(subscribeCart, readCart, emptyCart);
  const loggedIn = useSyncExternalStore(subscribeAuth, hasSession, () => false);
  const [addressId, setAddressId] = useState("");
  const add = (l: Line) => writeCart(addLine(readCart(), l));
  const setQuantity = (i: number, qty: number) => writeCart(setQty(readCart(), i, qty));
  const clear = () => writeCart([]);
  return (
    <Ctx.Provider value={{ lines, add, setQuantity, clear, addressId, setAddressId, loggedIn }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <AppState>");
  return v;
}
