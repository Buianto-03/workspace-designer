import { DESK_EDGE_CM, DESK_GAP_CM, FOOTPRINT_CM, PX_PER_CM } from "./catalog";

/** Screen panel sizes in scene units. Real sizes: 24" 54×32 cm, 27" 61×36 cm, 34" 21:9 81×36 cm. */
export const MONITOR_DIMS: Record<string, { w: number; h: number; curved?: boolean }> = {
  mon24: { w: 162, h: 96 },
  mon27: { w: 183, h: 108 },
  mon34: { w: 243, h: 108, curved: true },
};
/** The screen sits ~12 cm above the desk. */
export const MONITOR_NECK = 36;

/** Shift so the keyboard + mouse pair (not just the keyboard) is centred: keyboard −66…66, mouse up to +95. */
const KEYBOARD_SET_OFFSET = 14;

export interface PlacedItem {
  /** product id, which also picks the artwork */
  id: string;
  /** unique React key (several monitors can share an id) */
  key: string;
  /** x of the item's bottom-centre, relative to the desk centre */
  x: number;
  /** "back" items are drawn first, "front" items over them */
  layer: "back" | "front";
  /** which demo picture a monitor shows */
  variant?: number;
  /** extra height above the desk top (the webcam sits on a monitor) */
  lift?: number;
  /** set when the item hangs off the desk: its footprint as [left, right], relative to x */
  overhang?: [number, number];
}

export interface DeskLayout {
  items: PlacedItem[];
  /** x of every lamp base, for the night light layer */
  lampXs: number[];
  /** monitor positions, for the night glow */
  monitorBoxes: { x: number; w: number; h: number }[];
}

interface SideItem {
  id: string;
  key: string;
  w: number;
  /** distance from the left edge of the footprint to the art's anchor */
  anchor: number;
  layer: PlacedItem["layer"];
}

/**
 * Works out where every desktop item goes, in scene units at real-world scale (cm × PX_PER_CM).
 * - Screens (or the laptop, when there are none) are centred on the desk.
 * - Side items get their own lanes from the desk edges inwards: plant and fan on the left, lamp and
 *   headphones on the right, the laptop beside the screens on whichever side is emptier.
 *   So nothing tall ever covers a monitor.
 * - Keyboard + mouse always sit in the middle of the desk.
 * - An over-full desk is still drawn at true scale: the side lanes are pushed outwards and hang off
 *   the edges (marked with `overhang`), so the user sees exactly how much doesn't fit.
 */
export function layoutDesk(half: number, acc: Record<string, number>): DeskLayout {
  const items: PlacedItem[] = [];
  const has = (id: string) => (acc[id] ?? 0) > 0;
  const GAP = DESK_GAP_CM * PX_PER_CM;
  const EDGE = DESK_EDGE_CM * PX_PER_CM;
  const fw = (id: string) => FOOTPRINT_CM[id] * PX_PER_CM;

  // Screens: biggest one in the middle, then alternate left/right.
  const screens: string[] = [];
  for (const id of ["mon34", "mon27", "mon24"]) for (let i = 0; i < (acc[id] ?? 0); i++) screens.push(id);
  const ordered: string[] = [];
  screens.forEach((s, i) => (i % 2 === 0 ? ordered.push(s) : ordered.unshift(s)));
  const total = ordered.reduce((t, id) => t + MONITOR_DIMS[id].w, 0) + GAP * Math.max(0, ordered.length - 1);

  // one lane entry per copy: two lamps stand side by side, never on top of each other
  const sides = (id: string, anchor: number, layer: PlacedItem["layer"]): SideItem[] =>
    Array.from({ length: acc[id] ?? 0 }, (_, i) => ({ id, key: i ? `${id}-${i + 1}` : id, w: fw(id), anchor, layer }));
  const side = (id: string, anchor: number, layer: PlacedItem["layer"]) => sides(id, anchor, layer)[0];
  const leftSide = [...sides("deskplant", fw("deskplant") / 2, "front"), ...sides("fan", fw("fan") / 2, "back")];
  // lamp art spans x −96…+24 around its base; headphones −30…+30
  const rightSide = [...sides("lamp", 96, "back"), ...sides("headphones", 30, "front")];

  const laptopBeside = has("laptopstand") && screens.length > 0;
  if (laptopBeside) {
    const width = (items: SideItem[]) => items.reduce((t, it) => t + it.w, 0);
    const laptop = side("laptopstand", fw("laptopstand") / 2, "front");
    (width(leftSide) <= width(rightSide) ? leftSide : rightSide).push(laptop);
  }

  const lane = (list: SideItem[], from: number, dir: 1 | -1) => {
    let edge = from;
    const xs = list.map((it) => {
      const x = dir > 0 ? edge + it.anchor : edge - it.w + it.anchor;
      edge += dir * (it.w + GAP);
      return x;
    });
    return { xs, edge };
  };
  const left = lane(leftSide, -half + EDGE, 1);
  const right = lane(rightSide, half - EDGE, -1);
  let L = left.edge;
  let R = right.edge;

  // The main screen block is centred, and only slides off-centre when side items leave no room.
  const block = total || (has("laptopstand") && !laptopBeside ? fw("laptopstand") : 0);
  // Not enough room: push both side lanes outwards, half of the shortfall each.
  const push = Math.max(0, L + block - R) / 2;
  L -= push;
  R += push;
  const c = block ? Math.min(Math.max(0, L + block / 2), R - block / 2) : 0;

  const lampXs: number[] = [];
  const placeSide = (it: SideItem, x: number) => {
    const from = x - it.anchor;
    const off = from < -half || from + it.w > half;
    if (it.id === "lamp") lampXs.push(x);
    items.push({ id: it.id, key: it.key, x, layer: it.layer, overhang: off ? [-it.anchor, it.w - it.anchor] : undefined });
  };
  leftSide.forEach((it, i) => placeSide(it, left.xs[i] - push));
  rightSide.forEach((it, i) => placeSide(it, right.xs[i] + push));

  let cursor = c - total / 2;
  const monitorBoxes: DeskLayout["monitorBoxes"] = [];
  const counter: Record<string, number> = {};
  const monitorX: number[] = [];
  ordered.forEach((id, i) => {
    const d = MONITOR_DIMS[id];
    const x = cursor + d.w / 2;
    cursor += d.w + GAP;
    counter[id] = (counter[id] ?? 0) + 1;
    monitorX.push(x);
    monitorBoxes.push({ x, w: d.w, h: d.h + MONITOR_NECK });
    items.push({ id, key: `${id}-${counter[id]}`, x, layer: "back", variant: i % 3 });
  });

  if (has("webcam")) {
    // on top of the middle monitor, or on the desk if there is none
    const mid = Math.floor(ordered.length / 2);
    const monitor = ordered[mid];
    items.push({
      id: "webcam",
      key: "webcam",
      x: monitor ? monitorX[mid] : c,
      layer: "back",
      lift: monitor ? MONITOR_DIMS[monitor].h + MONITOR_NECK - 2 : 0,
    });
  }
  if (has("laptopstand") && !laptopBeside) items.push({ id: "laptopstand", key: "laptopstand", x: c, layer: "front" });
  if (has("keyboard")) items.push({ id: "keyboard", key: "keyboard", x: -KEYBOARD_SET_OFFSET, layer: "front" });

  return { items, lampXs, monitorBoxes };
}
