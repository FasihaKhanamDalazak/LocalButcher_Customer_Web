"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

// Pass no path to wait. A late answer for an old path is ignored.
export function useGet<T>(path?: string): { data?: T; error?: string } {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>();
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path).then(
      (data) => live && setState({ path, data }),
      (e: Error) => live && setState({ path, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [path]);
  return state && state.path === path ? state : {};
}
