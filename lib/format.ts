export const inr = (n: number) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** "09:16:00" or "23:30" to "9:16 am" / "11:30 pm". */
export function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Seconds to "12:34", or "1h 05m" once past an hour. */
export function countdown(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
