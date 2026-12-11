// The package ships no types. Only the calls the site makes are declared.
declare module "@cashfreepayments/cashfree-js" {
  export function load(options: { mode: "sandbox" | "production" }): Promise<{
    checkout(options: { paymentSessionId: string; redirectTarget: "_modal" }): Promise<unknown>;
  } | null>;
}
