"use client";

import { motion } from "motion/react";
import { deskSpace } from "@/lib/catalog";

/** How many cm of the desk top the gear uses, as a meter. */
export function DeskSpace({ deskId, acc }: { deskId: string; acc: Record<string, number> }) {
  const { used, available, over } = deskSpace(deskId, acc);
  const pct = Math.min(100, (used / available) * 100);
  const free = available - used;
  const tight = free < 20;
  return (
    <div className="mb-3 rounded-2xl bg-sand/70 p-3">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold">📏 Desk space</span>
        <span className="tabular-nums text-ink/60">
          {used} / {available} cm used · <b className={tight ? "text-coral" : "text-teal"}>{over ? `${over} cm over` : `${free} cm free`}</b>
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
        <motion.div
          className={`h-full rounded-full ${tight ? "bg-coral" : "bg-teal"}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
        />
      </div>
      {over ? (
        <p className="mt-1.5 text-[11px] font-medium leading-snug text-coral">
          ⚠️ Some gear hangs off the edge. Remove {over} cm of it or pick a bigger desk. You can still rent it like this.
        </p>
      ) : (
        <p className="mt-1.5 text-[11px] leading-snug text-ink/50">
          Everything is drawn to real scale, so if it doesn&apos;t fit here, it won&apos;t fit in real life either.
        </p>
      )}
    </div>
  );
}
