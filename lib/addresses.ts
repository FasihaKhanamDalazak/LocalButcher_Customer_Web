"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { useApp } from "./app-state";

export type Address = { id: string; label: string; addressLine1: string; landmark?: string | null; isDefault: boolean; latitude: number; longitude: number };

export function useAddresses() {
  const { loggedIn, addressId } = useApp();
  const [list, setList] = useState<Address[]>();
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api<Address[]>("/customer/addresses").then(
        (data) => { setList(data); setError(""); },
        (e: Error) => setError(e.message),
      ),
    [],
  );
  useEffect(() => {
    if (loggedIn) load();
  }, [loggedIn, load]);

  // The customer's pick, else their default, else the first saved address.
  const selected = list?.find((a) => a.id === addressId) ?? list?.find((a) => a.isDefault) ?? list?.[0];
  return { list, selected, error, setError, load };
}
