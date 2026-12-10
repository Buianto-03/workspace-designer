"use client";

import { Price } from "../ui";

/** Running weekly total with the "Review & rent" call to action. */
export function SummaryRow({
  total,
  count,
  onRent,
  onShare,
}: {
  total: number;
  count: number;
  onRent: () => void;
  onShare?: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <div className="text-xs text-ink/60">{count} items in your setup</div>
        <div className="flex items-baseline gap-1">
          <Price value={total} className="font-display text-2xl font-bold" />
          <span className="text-sm text-ink/60">/ week</span>
        </div>
      </div>
      {onShare && (
        <button onClick={onShare} aria-label="Share setup" className="grid size-11 place-items-center rounded-full border border-ink/15 text-lg">
          🔗
        </button>
      )}
      <button
        onClick={onRent}
        className="group rounded-full bg-coral px-5 py-3 font-semibold text-white shadow-cta transition hover:brightness-105 active:scale-95"
      >
        Review &amp; rent <span className="inline-block transition group-hover:translate-x-0.5">→</span>
      </button>
    </div>
  );
}
