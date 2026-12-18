"use client";

import { clock, countdown } from "@/lib/format";
import type { Slot } from "@/lib/lb-api";
import { istDaySeconds, minutesOfDay, slotInfo } from "@/lib/slots";
import { useNow } from "@/lib/use-now";

// One live line: can I order right now, for which window, and how long is left.
export default function HeroLive({ slots }: { slots: Slot[] }) {
  const now = useNow();
  if (!now || !slots.length) return <div className="h-12" />;
  const day = istDaySeconds(now);
  const open = slots.map((s) => ({ s, i: slotInfo(s, day) })).find((x) => x.i.state === "ordering");
  const next = slots.find((s) => minutesOfDay(s.orderWindowStart) * 60 > day) ?? slots[0];

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-cream/25 bg-cream/10 py-2.5 pl-4 pr-5 text-sm text-cream backdrop-blur">
      <span className={`size-2.5 rounded-full ${open ? "pulse-ring bg-brand" : "bg-cream/50"}`} />
      {open ? (
        <span>
          Ordering now for <b>{clock(open.s.startTime)} to {clock(open.s.endTime)}</b> delivery
          <span className="ml-2 font-bold text-[#F2A79E] tabular-nums">closes in {countdown(open.i.secondsLeft)}</span>
        </span>
      ) : (
        <span>Orders reopen at <b>{clock(next.orderWindowStart)}</b></span>
      )}
    </div>
  );
}
