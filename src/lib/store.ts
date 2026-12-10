"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ACCESSORIES,
  CHAIRS,
  Config,
  DEFAULT_CONFIG,
  DESKS,
  DESK_BY_ID,
  FOOTPRINT_CM,
  MAX_SCREENS,
  PRODUCT_BY_ID,
  SCREEN_IDS,
  deskSpace,
  screenCount,
  trimToDesk,
} from "./catalog";

export type TimeOfDay = "day" | "sunset" | "night";

interface State extends Config {
  standing: boolean;
  time: TimeOfDay;
  weeks: number;
  /** last item that changed, used to highlight it in the preview */
  pulse: { id: string; n: number } | null;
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

let n = 0;
const pulse = (id: string) => ({ id, n: ++n });

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      standing: false,
      time: "day",
      weeks: 4,
      pulse: null,
      toast: null,

      setDesk: (id) => {
        const s = get();
        const d = DESK_BY_ID[id];
        if (!d) return;
        const space = deskSpace(id, s.acc);
        if (!space.fits) {
          s.notify(
            `📏 Your gear needs ${space.used} cm, but the ${d.cm} cm ${d.name} only has ${space.available} cm of usable space. Remove ${space.used - space.available} cm of gear first.`,
          );
          return;
        }
        set({ desk: id, standing: d.adjustable ? s.standing : false, pulse: pulse(id) });
      },
      setChair: (id) => set({ chair: id, pulse: pulse(id) }),
      add: (id) => {
        const s = get();
        const p = PRODUCT_BY_ID[id];
        if (!p) return;
        const q = s.acc[id] ?? 0;
        if (SCREEN_IDS.includes(id) && screenCount(s.acc) >= MAX_SCREENS) {
          s.notify(`Max ${MAX_SCREENS} screens. Your neck will thank us 🙏`);
          return;
        }
        if (q >= (p.max ?? 1)) {
          s.notify(`You already have the ${p.name}.`);
          return;
        }
        const next = { ...s.acc, [id]: q + 1 };
        const space = deskSpace(s.desk, next);
        if (!space.fits) {
          const before = deskSpace(s.desk, s.acc);
          const free = before.available - before.used;
          const extra = space.used - before.used; // item width + gap to its neighbour
          const gap = extra - FOOTPRINT_CM[id];
          s.notify(
            `📏 No room: the ${p.name} needs ${extra} cm (${FOOTPRINT_CM[id]} cm${gap ? ` + ${gap} cm gap` : ""}), only ${free} cm free. Remove something or pick a bigger desk.`,
          );
          return;
        }
        set({ acc: { ...s.acc, [id]: q + 1 }, pulse: pulse(id) });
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
      apply: (c) => set({ desk: c.desk, chair: c.chair, acc: { ...c.acc }, standing: false, pulse: pulse(c.desk) }),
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
        set({ desk, chair, acc: trimToDesk(desk, acc), standing: false, pulse: pulse(desk) });
        get().notify("🎲 Fresh setup rolled! Tweak anything you like.");
      },
      setStanding: (v) => set({ standing: v }),
      setTime: (t) => set({ time: t }),
      setWeeks: (w) => set({ weeks: w }),
      notify: (msg) => {
        const toast = { msg, n: ++n };
        set({ toast });
        setTimeout(() => {
          if (get().toast?.n === toast.n) set({ toast: null });
        }, 2600);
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

export const selectConfig = (s: State): Config => ({ desk: s.desk, chair: s.chair, acc: s.acc });
