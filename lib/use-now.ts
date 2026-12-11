"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};

/** Epoch seconds, ticking every second. 0 on the server and first paint, so markup matches. */
export const useNow = () => useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000), () => 0);
