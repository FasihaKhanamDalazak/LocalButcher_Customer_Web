"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// Pass no path to wait. A late answer for an old path is ignored.
// refreshMs: ask again on that interval; a failed refresh keeps the last good data.
export function useGet<T>(path?: string, refreshMs?: number): { data?: T; error?: string; reload: () => void } {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>();
  const [round, setRound] = useState(0);
  const reload = useCallback(() => setRound((n) => n + 1), []);

  useEffect(() => {
    if (!path) return;
    let live = true;
    const fetchIt = () =>
      api<T>(path).then(
        (data) => live && setState({ path, data }),
        (e: Error) => live && setState((s) => (s?.path === path && s.data ? s : { path, error: e.message })),
      );
    fetchIt();
    const id = refreshMs ? setInterval(fetchIt, refreshMs) : undefined;
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [path, refreshMs, round]);

  return { ...(state && state.path === path ? state : {}), reload };
}
