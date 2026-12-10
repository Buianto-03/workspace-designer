"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { FOOTPRINT_CM, Product, deskSpace, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Thumb } from "../ui";

/** One catalogue entry. Desks and chairs are picked (one of each); accessories are added with a quantity. */
export function ProductCard({ p, flash }: { p: Product; flash?: number }) {
  const { desk, chair, acc, setDesk, setChair, add, remove } = useStore(
    useShallow((s) => ({
      desk: s.desk,
      chair: s.chair,
      acc: s.acc,
      setDesk: s.setDesk,
      setChair: s.setChair,
      add: s.add,
      remove: s.remove,
    })),
  );
  const ref = useRef<HTMLDivElement>(null);
  const qty = acc[p.id] ?? 0;
  const single = p.category === "desk" || p.category === "chair";
  const selected = single ? (p.category === "desk" ? desk : chair) === p.id : qty > 0;
  const max = p.max ?? 1;

  useEffect(() => {
    if (flash) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [flash]);

  const choose = () => (p.category === "desk" ? setDesk(p.id) : setChair(p.id));
  const deskOver = p.category === "desk" && !selected ? deskSpace(p.id, acc).over : 0;
  const tooSmall = deskOver > 0;
  const noRoom =
    !single && FOOTPRINT_CM[p.id] !== undefined && qty < max && !deskSpace(desk, { ...acc, [p.id]: qty + 1 }).fits;

  return (
    <motion.div
      ref={ref}
      layout
      animate={flash ? { scale: [1, 1.03, 1] } : undefined}
      key={flash}
      className={`group relative flex overflow-hidden rounded-2xl border transition-colors ${
        selected ? "border-teal bg-teal/[.04] ring-2 ring-teal/25" : "border-ink/10 bg-white hover:border-ink/25"
      }`}
    >
      {p.badge && (
        <span className="absolute left-2 top-2 z-10 rounded-full bg-coral px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          {p.badge}
        </span>
      )}
      {selected && (
        <span className="absolute left-2 bottom-2 z-10 grid size-6 place-items-center rounded-full bg-teal text-xs text-white">✓</span>
      )}
      <button
        onClick={single ? choose : () => add(p.id)}
        className="flex w-[38%] shrink-0 items-center justify-center bg-gradient-to-br from-[#f3ebdf] to-[#fbf8f3] p-3 pt-7"
        aria-label={single ? `Choose ${p.name}` : `Add ${p.name}`}
      >
        <Thumb id={p.id} className="h-full w-full transition duration-300 group-hover:scale-105" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug">{p.name}</h3>
          <div className="shrink-0 text-right text-sm font-bold text-teal">
            {money(p.price)}
            <span className="text-[11px] font-normal text-ink/50">/wk</span>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-ink/60">{p.blurb}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {p.specs.map((s) => (
            <span key={s} className="rounded-md bg-ink/[.04] px-1.5 py-0.5 text-[10.5px] text-ink/60">
              {s}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-2">
          {single ? (
            <button
              onClick={choose}
              disabled={selected}
              className={`w-full rounded-full py-2 text-sm font-semibold transition ${
                selected
                  ? "bg-teal/10 text-teal"
                  : tooSmall
                    ? "bg-coral/10 text-coral hover:bg-coral/15 active:scale-[.98]"
                    : "bg-ink text-white hover:bg-ink/90 active:scale-[.98]"
              }`}
            >
              {selected ? "In your setup" : tooSmall ? `Choose · ${deskOver} cm too small ⚠️` : "Choose"}
            </button>
          ) : qty === 0 ? (
            <button
              onClick={() => add(p.id)}
              className={`w-full rounded-full py-2 text-sm font-semibold transition active:scale-[.98] ${
                noRoom ? "bg-coral/10 text-coral hover:bg-coral/15" : "bg-ink text-white hover:bg-ink/90"
              }`}
            >
              {noRoom ? `+ Add anyway · won't fit ⚠️` : "+ Add to setup"}
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-full bg-teal/10 p-1">
              <button
                onClick={() => remove(p.id)}
                aria-label={`Remove one ${p.name}`}
                className="grid size-8 place-items-center rounded-full bg-white text-lg font-semibold text-teal shadow-sm"
              >
                {qty === 1 ? "🗑" : "−"}
              </button>
              <span className="text-sm font-semibold text-teal">{max > 1 ? `${qty} in setup` : "In your setup"}</span>
              <button
                onClick={() => add(p.id)}
                disabled={qty >= max}
                title={noRoom ? "Won't fit on your desk" : undefined}
                aria-label={`Add another ${p.name}`}
                className="grid size-8 place-items-center rounded-full bg-white text-lg font-semibold text-teal shadow-sm disabled:opacity-30"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
