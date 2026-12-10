"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  ACCESSORIES,
  CHAIRS,
  Category,
  DESKS,
  DESK_BY_ID,
  FOOTPRINT_CM,
  PRESETS,
  Product,
  decodeConfig,
  encodeConfig,
  itemCount,
  deskSpace,
  money,
  weeklyTotal,
} from "@/lib/catalog";
import { TimeOfDay, useStore } from "@/lib/store";
import { ArtDefs } from "./art";
import { Checkout } from "./Checkout";
import { Scene } from "./Scene";
import { Price, Thumb, Toast, shareUrl } from "./ui";

const TABS: { id: Category; label: string; icon: string }[] = [
  { id: "desk", label: "Desk", icon: "🪵" },
  { id: "chair", label: "Chair", icon: "💺" },
  { id: "screens", label: "Screens", icon: "🖥️" },
  { id: "gear", label: "Gear", icon: "⌨️" },
  { id: "room", label: "Room", icon: "🌴" },
];

const TIMES: { id: TimeOfDay; label: string; icon: string }[] = [
  { id: "day", label: "Day", icon: "☀️" },
  { id: "sunset", label: "Sunset", icon: "🌅" },
  { id: "night", label: "Night", icon: "🌙" },
];

export default function Designer() {
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Category>("desk");
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  const [checkout, setCheckout] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const config = useStore(useShallow((s) => ({ desk: s.desk, chair: s.chair, acc: s.acc })));
  const { standing, time, setStanding, setTime, apply, surprise, notify } = useStore(
    useShallow((s) => ({
      standing: s.standing,
      time: s.time,
      setStanding: s.setStanding,
      setTime: s.setTime,
      apply: s.apply,
      surprise: s.surprise,
      notify: s.notify,
    })),
  );

  // Restore the last session, then let a shared link (?s=...) win.
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => {
      const s = new URLSearchParams(window.location.search).get("s");
      const shared = s ? decodeConfig(s) : null;
      if (shared) {
        apply(shared);
        notify("👋 Someone shared their dream setup with you!");
        window.history.replaceState(null, "", window.location.pathname);
      }
      setReady(true);
    });
  }, [apply, notify]);

  const desk = DESK_BY_ID[config.desk];
  const total = weeklyTotal(config);
  const count = itemCount(config);
  const activePreset = PRESETS.find((p) => encodeConfig(p.config) === encodeConfig(config))?.id;

  const onPick = (c: Category, id: string) => {
    setTab(c);
    setFlash({ id, n: Date.now() });
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const share = async () => {
    const url = shareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
      notify("🔗 Link copied. Send it to your co-founder!");
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  return (
    <div className="min-h-dvh bg-sand text-ink">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <ArtDefs />
      </svg>

      {/* ------------------------------------------------ header */}
      <header className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-2xl bg-teal text-xl text-white shadow-sm">🌴</div>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold tracking-tight">Workspace Designer</div>
            <div className="text-xs text-ink/60">Rent your dream desk setup in Bali · delivered in 48 h</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={share}
            className="hidden rounded-full border border-ink/15 bg-white/70 px-4 py-2 text-sm font-medium transition hover:bg-white sm:block"
          >
            🔗 Share setup
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1400px] gap-5 px-4 pb-32 pt-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:pb-10">
        {/* ------------------------------------------------ stage */}
        <section className="flex min-w-0 flex-col gap-4">
          <div className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-30px_rgba(15,60,55,.45)] ring-1 ring-ink/5">
            <div className="aspect-[1000/640] w-full">
              {ready ? (
                <Scene config={config} standing={standing} time={time} onPick={onPick} className="h-full w-full select-none" />
              ) : (
                <div className="h-full w-full animate-pulse bg-[#f3e9da]" />
              )}
            </div>

            {/* stage controls */}
            <div className="absolute bottom-3 left-3 flex gap-1 rounded-full bg-white/85 p-1 shadow-sm backdrop-blur sm:bottom-4 sm:left-4">
              {TIMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTime(t.id)}
                  aria-pressed={time === t.id}
                  title={t.label}
                  className={`rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                    time === t.id ? "bg-ink text-white" : "text-ink/70 hover:bg-ink/5"
                  }`}
                >
                  <span aria-hidden>{t.icon}</span>
                  <span className="ml-1 hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>

            <AnimatePresence>
              {desk?.adjustable && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute bottom-14 right-3 flex gap-1 rounded-full bg-white/85 p-1 shadow-sm backdrop-blur sm:bottom-16 sm:right-4"
                >
                  {[
                    { v: false, label: "Sit", icon: "🪑" },
                    { v: true, label: "Stand", icon: "🧍" },
                  ].map((o) => (
                    <button
                      key={o.label}
                      onClick={() => setStanding(o.v)}
                      aria-pressed={standing === o.v}
                      className={`rounded-full px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                        standing === o.v ? "bg-teal text-white" : "text-ink/70 hover:bg-ink/5"
                      }`}
                    >
                      {o.icon} {o.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-4 sm:left-4 sm:right-4">
              <button
                onClick={surprise}
                className="ml-auto rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur transition hover:scale-105 active:scale-95 sm:text-sm"
              >
                🎲 Surprise me
              </button>
            </div>
          </div>

          {/* presets */}
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="font-display text-base font-semibold">Start from a vibe</h2>
              <span className="text-xs text-ink/50">💡 Tip: click anything in the room to edit it</span>
            </div>
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    apply(p.config);
                    notify(`${p.emoji} ${p.name} loaded`);
                  }}
                  className={`min-w-[170px] md:min-w-0 snap-start rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                    activePreset === p.id ? "border-teal bg-teal/5 ring-2 ring-teal/30" : "border-ink/10 bg-white"
                  }`}
                >
                  <div className="text-2xl">{p.emoji}</div>
                  <div className="mt-1 text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-ink/60">{p.tagline}</div>
                  <div className="mt-2 text-xs font-medium text-teal">{money(weeklyTotal(p.config))}/week</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ configurator */}
        <aside ref={panelRef} className="flex min-w-0 flex-col lg:sticky lg:top-5 lg:h-[calc(100dvh-40px)]">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-30px_rgba(15,60,55,.45)] ring-1 ring-ink/5">
            <div className="border-b border-ink/5 p-4 pb-3">
              <h1 className="font-display text-2xl font-bold tracking-tight">Design your workspace</h1>
              <p className="mt-0.5 text-sm text-ink/60">Pick, mix, and watch it come to life. Everything is rented weekly.</p>
              <nav className="mt-3 grid grid-cols-5 gap-1" role="tablist">
                {TABS.map((t) => {
                  const n =
                    t.id === "desk" || t.id === "chair"
                      ? 1
                      : ACCESSORIES.filter((a) => a.category === t.id).reduce((s, a) => s + (config.acc[a.id] ?? 0), 0);
                  return (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => setTab(t.id)}
                      className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-xs font-medium transition ${
                        tab === t.id ? "text-white" : "text-ink/70 hover:bg-ink/5"
                      }`}
                    >
                      {tab === t.id && (
                        <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-2xl bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                      )}
                      <span className="relative text-lg leading-none" aria-hidden>
                        {t.icon}
                      </span>
                      <span className="relative">{t.label}</span>
                      {n > 0 && t.id !== "desk" && t.id !== "chair" && (
                        <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-coral text-[10px] font-bold text-white">{n}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {(tab === "screens" || tab === "gear" || tab === "desk") && <DeskSpace deskId={config.desk} acc={config.acc} />}
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.15 }}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1"
                >
                  {(tab === "desk" ? DESKS : tab === "chair" ? CHAIRS : ACCESSORIES.filter((a) => a.category === tab)).map((p) => (
                    <ProductCard key={p.id} p={p} flash={flash?.id === p.id ? flash.n : undefined} />
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* summary (desktop) */}
            <div className="hidden border-t border-ink/5 bg-white p-4 lg:block">
              <SummaryRow total={total} count={count} onRent={() => setCheckout(true)} />
            </div>
          </div>
        </aside>
      </main>

      {/* summary (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 p-3 backdrop-blur lg:hidden">
        <SummaryRow total={total} count={count} onRent={() => setCheckout(true)} onShare={share} />
      </div>

      <AnimatePresence>{checkout && <Checkout onClose={() => setCheckout(false)} />}</AnimatePresence>
      <Toast />
    </div>
  );
}

function DeskSpace({ deskId, acc }: { deskId: string; acc: Record<string, number> }) {
  const { used, available } = deskSpace(deskId, acc);
  const pct = Math.min(100, (used / available) * 100);
  const free = available - used;
  return (
    <div className="mb-3 rounded-2xl bg-sand/70 p-3">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold">📏 Desk space</span>
        <span className="tabular-nums text-ink/60">
          {used} / {available} cm used · <b className={free < 20 ? "text-coral" : "text-teal"}>{free} cm free</b>
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
        <motion.div
          className={`h-full rounded-full ${free < 20 ? "bg-coral" : "bg-teal"}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
        />
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-ink/50">Everything is drawn to real scale, so if it doesn&apos;t fit here, it won&apos;t fit in real life either.</p>
    </div>
  );
}

function SummaryRow({ total, count, onRent, onShare }: { total: number; count: number; onRent: () => void; onShare?: () => void }) {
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
        className="group rounded-full bg-coral px-5 py-3 font-semibold text-white shadow-[0_8px_24px_-8px_rgba(255,107,74,.8)] transition hover:brightness-105 active:scale-95"
      >
        Review &amp; rent <span className="inline-block transition group-hover:translate-x-0.5">→</span>
      </button>
    </div>
  );
}

function ProductCard({ p, flash }: { p: Product; flash?: number }) {
  const { desk, chair, qty, setDesk, setChair, add, remove } = useStore(
    useShallow((s) => ({
      desk: s.desk,
      chair: s.chair,
      qty: s.acc[p.id] ?? 0,
      setDesk: s.setDesk,
      setChair: s.setChair,
      add: s.add,
      remove: s.remove,
    })),
  );
  const ref = useRef<HTMLDivElement>(null);
  const single = p.category === "desk" || p.category === "chair";
  const selected = single ? (p.category === "desk" ? desk : chair) === p.id : qty > 0;
  const max = p.max ?? 1;

  useEffect(() => {
    if (flash) ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [flash]);

  const choose = () => (p.category === "desk" ? setDesk(p.id) : setChair(p.id));
  const acc = useStore((s) => s.acc);
  const tooSmall = p.category === "desk" && !selected && !deskSpace(p.id, acc).fits;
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
                    ? "bg-ink/5 text-ink/50"
                    : "bg-ink text-white hover:bg-ink/90 active:scale-[.98]"
              }`}
            >
              {selected ? "In your setup" : tooSmall ? "Too small for your gear" : "Choose"}
            </button>
          ) : qty === 0 ? (
            <button
              onClick={() => add(p.id)}
              className={`w-full rounded-full py-2 text-sm font-semibold transition active:scale-[.98] ${
                noRoom ? "bg-ink/5 text-ink/50" : "bg-ink text-white hover:bg-ink/90"
              }`}
            >
              {noRoom ? `No room (needs ${FOOTPRINT_CM[p.id]} cm)` : "+ Add to setup"}
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-full bg-teal/10 p-1">
              <button onClick={() => remove(p.id)} aria-label={`Remove one ${p.name}`} className="grid size-8 place-items-center rounded-full bg-white text-lg font-semibold text-teal shadow-sm">
                {qty === 1 ? "🗑" : "−"}
              </button>
              <span className="text-sm font-semibold text-teal">{max > 1 ? `${qty} in setup` : "In your setup"}</span>
              <button
                onClick={() => add(p.id)}
                disabled={qty >= max || noRoom}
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
