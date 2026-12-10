"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import {
  ACCESSORIES,
  CHAIRS,
  Config,
  DEFAULT_CONFIG,
  DESKS,
  DESK_BY_ID,
  FOOTPRINT_CM,
  PRODUCT_BY_ID,
  SCREEN_IDS,
  deskSpace,
  trimToDesk,
} from "./catalog";

export type TimeOfDay = "day" | "sunset" | "night";

interface State extends Config {
  standing: boolean;
  time: TimeOfDay;
  weeks: number;
  toast: { msg: string; n: number } | null;

  setDesk: (id: string) => void;
  setChair: (id: string) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  removeAll: (id: string) => void;
  apply: (c: Config) => void;
  surprise: () => void;
  setStanding: (v: boolean) => void;
  setTime: (t: TimeOfDay) => void;
  setWeeks: (w: number) => void;
  notify: (msg: string) => void;
}

let toastId = 0;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      standing: false,
      time: "day",
      weeks: 4,
      toast: null,

      setDesk: (id) => {
        const s = get();
        const d = DESK_BY_ID[id];
        if (!d) return;
        set({ desk: id, standing: d.adjustable ? s.standing : false });
        const space = deskSpace(id, s.acc);
        if (!space.fits) {
          s.notify(
            `⚠️ Your gear needs ${space.used} cm, but the ${d.cm} cm ${d.name} only has ${space.available} cm of usable space, so ${space.used - space.available} cm will hang off the edge.`,
          );
        }
      },
      setChair: (id) => set({ chair: id }),
      add: (id) => {
        const s = get();
        const p = PRODUCT_BY_ID[id];
        if (!p) return;
        const q = s.acc[id] ?? 0;
        if (q >= (p.max ?? 1)) {
          s.notify((p.max ?? 1) > 1 ? `That's the most: ${p.max} × ${p.name} per setup.` : `You already have the ${p.name}.`);
          return;
        }
        const next = { ...s.acc, [id]: q + 1 };
        set({ acc: next });
        // Over-full desks are allowed: warn instead of blocking, the scene shows the overhang.
        const space = deskSpace(s.desk, next);
        if (!space.fits) {
          const before = deskSpace(s.desk, s.acc);
          const free = Math.max(0, before.available - before.used);
          const extra = space.used - before.used; // item width + gap to its neighbour
          const gap = extra - FOOTPRINT_CM[id];
          s.notify(
            `⚠️ Added, but it doesn't fit: the ${p.name} needs ${extra} cm (${FOOTPRINT_CM[id]} cm${gap ? ` + ${gap} cm gap` : ""}), only ${free} cm was free. Your desk is now ${space.used - space.available} cm over.`,
          );
        }
      },
      remove: (id) =>
        set((s) => {
          const q = (s.acc[id] ?? 0) - 1;
          const acc = { ...s.acc };
          if (q <= 0) delete acc[id];
          else acc[id] = q;
          return { acc };
        }),
      removeAll: (id) =>
        set((s) => {
          const acc = { ...s.acc };
          delete acc[id];
          return { acc };
        }),
      apply: (c) => set({ desk: c.desk, chair: c.chair, acc: { ...c.acc }, standing: false }),
      surprise: () => {
        const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
        const desk = pick(DESKS).id;
        const chair = pick(CHAIRS).id;
        const acc: Record<string, number> = {};
        const screens = Math.floor(Math.random() * 3);
        for (let i = 0; i < screens; i++) {
          const id = pick(SCREEN_IDS.slice(0, 2));
          acc[id] = (acc[id] ?? 0) + 1;
        }
        for (const p of ACCESSORIES) {
          if (p.category !== "screens" && Math.random() < 0.45) acc[p.id] = 1;
        }
        set({ desk, chair, acc: trimToDesk(desk, acc), standing: false });
        get().notify("🎲 Fresh setup rolled! Tweak anything you like.");
      },
      setStanding: (v) => set({ standing: v }),
      setTime: (t) => set({ time: t }),
      setWeeks: (w) => set({ weeks: w }),
      notify: (msg) => {
        const toast = { msg, n: ++toastId };
        set({ toast });
        setTimeout(() => {
          if (get().toast?.n === toast.n) set({ toast: null });
        }, msg.startsWith("⚠️") ? 4500 : 2600);
      },
    }),
    {
      name: "workspace-designer",
      version: 2,
      skipHydration: true,
      // v1 used a desk that was drawn too wide; make old saved setups fit the real desk sizes
      migrate: (persisted) => {
        const p = persisted as Partial<State>;
        if (p?.desk && p.acc && DESK_BY_ID[p.desk]) return { ...p, acc: trimToDesk(p.desk, p.acc) } as State;
        return { ...DEFAULT_CONFIG } as State;
      },
      partialize: (s) => ({
        desk: s.desk,
        chair: s.chair,
        acc: s.acc,
        standing: s.standing,
        time: s.time,
        weeks: s.weeks,
      }),
    },
  ),
);

/** The current desk + chair + accessories, stable between renders while they don't change. */
export const useConfig = (): Config => useStore(useShallow((s) => ({ desk: s.desk, chair: s.chair, acc: s.acc })));
