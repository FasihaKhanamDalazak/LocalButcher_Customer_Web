import type { Slot } from "./lb-api";

export type SlotState = "ordering" | "delivering" | "past" | "upcoming";

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Seconds since midnight in India (UTC+5:30, no daylight saving). */
export const istDaySeconds = (epochSec: number) => (epochSec + 19800) % 86400;

/**
 * Each slot has an order window (until the cut-off minute ends) and a delivery window.
 * The order window for slot N runs while slot N-1 is being delivered.
 */
export function slotInfo(s: Slot, daySec: number) {
  const os = toMin(s.orderWindowStart) * 60;
  const oc = (toMin(s.orderCutoffTime) + 1) * 60;
  const st = toMin(s.startTime) * 60;
  const en = (toMin(s.endTime) + 1) * 60;
  const state: SlotState =
    daySec >= os && daySec < oc ? "ordering" : daySec >= st && daySec < en ? "delivering" : daySec >= en ? "past" : "upcoming";
  return {
    state,
    secondsLeft: state === "ordering" ? oc - daySec : 0,
    progress: state === "ordering" ? (daySec - os) / (oc - os) : 0,
  };
}

export const minutesOfDay = (t: string) => toMin(t);
