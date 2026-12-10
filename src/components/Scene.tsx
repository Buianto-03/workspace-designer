"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import {
  Category,
  Config,
  DESK_BY_ID,
  DESK_EDGE_CM,
  DESK_GAP_CM,
  FOOTPRINT_CM,
  PRODUCT_BY_ID,
  PX_PER_CM,
} from "@/lib/catalog";
import type { TimeOfDay } from "@/lib/store";
import {
  BeanBagArt,
  ChairArt,
  DESK_TOP,
  DeskArt,
  DeskPlantArt,
  FairyLightsArt,
  FanArt,
  HeadphonesArt,
  KeyboardArt,
  LampArt,
  LampLight,
  LaptopStandArt,
  MONITOR_DIMS,
  MONITOR_NECK,
  MonitorArt,
  MonsteraArt,
  RugArt,
  SIT_H,
  STAND_H,
  SurfboardArt,
  WebcamArt,
  WhiteboardArt,
} from "./art";

const W = 1000;
const H = 640;
const FLOOR_Y = 470;
const DESK_X = 500;
const DESK_Y = 540;
const spring = { type: "spring" as const, stiffness: 110, damping: 18 };
/** Shift so the keyboard + mouse pair (not just the keyboard) is centred: (−66 + 95) / 2 */
const KEYBOARD_SET_OFFSET = 14;

const SKY: Record<TimeOfDay, { stops: string[]; sea: string; sun: string; sunPos: [number, number]; sunR: number; palm: string }> = {
  day: { stops: ["#5fb4ea", "#a9dcf7", "#e3f5fd"], sea: "#2b9cc6", sun: "#ffe07a", sunPos: [395, 105], sunR: 26, palm: "#2f6b45" },
  sunset: { stops: ["#5c4a9b", "#f0767a", "#ffc879"], sea: "#7a5e98", sun: "#ffb057", sunPos: [520, 250], sunR: 38, palm: "#3b2a3f" },
  night: { stops: ["#070d24", "#16224a", "#2a3a6c"], sea: "#141f42", sun: "#f3f0dc", sunPos: [610, 95], sunR: 18, palm: "#0d1426" },
};

interface Placed {
  id: string;
  key: string;
  x: number;
  layer: "back" | "front";
  scale?: number;
  node: ReactNode;
}

/**
 * Works out where every desktop item goes for a given desk + accessories.
 * Side items (plant, fan, laptop on the left; lamp, headphones on the right) each get their own lane
 * from the desk edges inwards, and the screens are scaled to fit the lane that is left in the middle,
 * so nothing tall ever covers a monitor. If the desk is simply too crowded, everything on it is
 * scaled down together (`fit`) instead of overlapping.
 */
function layoutDesk(half: number, acc: Record<string, number>) {
  const items: Placed[] = [];
  const has = (id: string) => (acc[id] ?? 0) > 0;
  // everything in scene units at the real-world scale (cm × PX_PER_CM)
  const GAP = DESK_GAP_CM * PX_PER_CM;
  const EDGE = DESK_EDGE_CM * PX_PER_CM;
  const fw = (id: string) => FOOTPRINT_CM[id] * PX_PER_CM;

  // Screens: biggest one in the middle, then alternate left/right.
  const screens: string[] = [];
  for (const id of ["mon34", "mon27", "mon24"]) for (let i = 0; i < (acc[id] ?? 0); i++) screens.push(id);
  const ordered: string[] = [];
  screens.forEach((s, i) => (i % 2 === 0 ? ordered.push(s) : ordered.unshift(s)));
  const total = ordered.reduce((t, id) => t + MONITOR_DIMS[id].w, 0) + GAP * Math.max(0, ordered.length - 1);

  // footprints (scene units) of things that stand beside the screens
  const leftSide: { id: string; w: number; node: ReactNode; layer: Placed["layer"] }[] = [];
  if (has("deskplant")) leftSide.push({ id: "deskplant", w: fw("deskplant"), node: <DeskPlantArt />, layer: "front" });
  if (has("fan")) leftSide.push({ id: "fan", w: fw("fan"), node: <FanArt />, layer: "back" });
  const laptopBeside = has("laptopstand") && screens.length > 0;

  // lamp art spans x -96..+24 around its base; headphones -30..+30
  const rightSide: { id: string; w: number; anchor: number; node: ReactNode; layer: Placed["layer"] }[] = [];
  if (has("lamp")) rightSide.push({ id: "lamp", w: fw("lamp"), anchor: 96, node: <LampArt />, layer: "back" });
  if (has("headphones")) rightSide.push({ id: "headphones", w: fw("headphones"), anchor: 30, node: <HeadphonesArt />, layer: "front" });

  // The laptop goes next to the screens on whichever side is emptier, so the screens stay centred.
  if (laptopBeside) {
    const width = (side: { w: number }[]) => side.reduce((t, it) => t + it.w, 0);
    const laptop = { id: "laptopstand", w: fw("laptopstand"), node: <LaptopStandArt />, layer: "front" as const };
    if (width(leftSide) <= width(rightSide)) leftSide.push(laptop);
    else rightSide.push({ ...laptop, anchor: laptop.w / 2 });
  }

  const sides = [...leftSide, ...rightSide].reduce((t, it) => t + it.w + GAP, 0);
  // The store never lets more onto a desk than physically fits (deskSpace), so `fit` stays 1 and
  // everything is drawn at true scale. It only kicks in as a safety net for an invalid state.
  const need = sides + total;
  const avail = 2 * half - 2 * EDGE;
  const fit = Math.min(1, avail / need);
  const h = half / fit; // work in un-scaled units

  let L = -h + EDGE;
  for (const it of leftSide) {
    items.push({ id: it.id, key: it.id, x: L + it.w / 2, layer: it.layer, node: it.node });
    L += it.w + GAP;
  }
  let R = h - EDGE;
  let lampX: number | null = null;
  for (const it of rightSide) {
    const x = R - it.w + it.anchor;
    if (it.id === "lamp") lampX = x * fit;
    items.push({ id: it.id, key: it.id, x, layer: it.layer, node: it.node });
    R -= it.w + GAP;
  }

  // The main screen block (monitors, or the laptop when there are none) is centred on the desk,
  // in line with the chair and keyboard. It only slides off-centre when side items leave no room.
  const block = total || (has("laptopstand") && !laptopBeside ? FOOTPRINT_CM.laptopstand * PX_PER_CM : 0);
  const c = block ? Math.min(Math.max(0, L + block / 2), R - block / 2) : 0;
  const s = 1; // screens are never shrunk: a 24" monitor is always 54 cm wide
  let cursor = c - (total * s) / 2;
  const monitorBoxes: { x: number; w: number; h: number; s: number }[] = [];
  const counter: Record<string, number> = {};
  ordered.forEach((id, i) => {
    const d = MONITOR_DIMS[id];
    const x = cursor + (d.w * s) / 2;
    cursor += (d.w + GAP) * s;
    counter[id] = (counter[id] ?? 0) + 1;
    monitorBoxes.push({ x: x * fit, w: d.w * s * fit, h: (d.h + MONITOR_NECK) * s * fit, s: s * fit });
    items.push({ id, key: `${id}-${counter[id]}`, x, scale: s, layer: "back", node: <MonitorArt id={id} variant={i % 3} /> });
  });

  if (has("webcam")) {
    const mid = ordered.length ? Math.floor(ordered.length / 2) : -1;
    const box = mid >= 0 ? monitorBoxes[mid] : null;
    items.push({
      id: "webcam",
      key: "webcam",
      x: box ? box.x / fit : c,
      layer: "back",
      node: <g transform={`translate(0 ${box ? -box.h / fit + 2 : 0})`}>{<WebcamArt />}</g>,
    });
  }
  if (has("laptopstand") && !laptopBeside)
    items.push({ id: "laptopstand", key: "laptopstand", x: c, layer: "front", node: <LaptopStandArt /> });

  // Keyboard + mouse always sit in the middle of the desk, as a pair (keyboard −66…66, mouse up to +95).
  if (has("keyboard")) items.push({ id: "keyboard", key: "keyboard", x: -KEYBOARD_SET_OFFSET, layer: "front", node: <KeyboardArt /> });

  return { items, lampX, monitorBoxes, fit };
}

function Pick({
  id,
  onPick,
  interactive,
  children,
}: {
  id: string;
  onPick?: (c: Category, id: string) => void;
  interactive: boolean;
  children: ReactNode;
}) {
  const p = PRODUCT_BY_ID[id];
  if (!interactive || !p) return <>{children}</>;
  return (
    <g
      className="scene-item cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        onPick?.(p.category, id);
      }}
    >
      <title>{`${p.name} · $${p.price}/week. Click to edit`}</title>
      {children}
    </g>
  );
}

/** Drop-in animation for anything added to the scene. */
function Drop({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.g
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -30, opacity: 0, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay }}
    >
      {children}
    </motion.g>
  );
}

function Pop({ children }: { children: ReactNode }) {
  return (
    <motion.g
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
      style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
    >
      {children}
    </motion.g>
  );
}

export function Scene({
  config,
  standing,
  time,
  onPick,
  interactive = true,
  className,
}: {
  config: Config;
  standing: boolean;
  time: TimeOfDay;
  onPick?: (c: Category, id: string) => void;
  interactive?: boolean;
  className?: string;
}) {
  const desk = DESK_BY_ID[config.desk] ?? DESK_BY_ID.bamboo;
  const half = desk.half;
  const h = desk.adjustable && standing ? STAND_H : SIT_H;
  const surfaceY = DESK_Y - h - DESK_TOP;
  const { items, lampX, monitorBoxes, fit } = layoutDesk(half, config.acc);
  const has = (id: string) => (config.acc[id] ?? 0) > 0;
  const sky = SKY[time];
  const night = time === "night";
  // The chair stands ~1 m closer to the viewer than the desk. Seen from eye height that puts it lower
  // in the frame (its wheels drop out of shot), so a real 120 cm chair doesn't hide the desk top.
  // The chair always sits in the middle of the desk; it rolls aside when you stand.
  const chairX = standing && desk.adjustable ? DESK_X - half - 70 : DESK_X;
  const chairY = standing && desk.adjustable ? 640 : 690;

  const renderItems = (layer: "back" | "front") => (
    <AnimatePresence>
      {items
        .filter((it) => it.layer === layer)
        .map((it) => (
          <motion.g key={it.key} initial={false} animate={{ x: it.x }} transition={spring}>
            <Pick id={it.id} onPick={onPick} interactive={interactive}>
              <Drop>
                <g transform={it.scale && it.scale !== 1 ? `scale(${it.scale})` : undefined}>{it.node}</g>
              </Drop>
            </Pick>
          </motion.g>
        ))}
    </AnimatePresence>
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label="Preview of your Bali workspace"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          {sky.stops.map((c, i) => (
            <stop key={i} offset={i / (sky.stops.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c4976a" />
          <stop offset="1" stopColor="#d8ad80" />
        </linearGradient>
        <linearGradient id="wallGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6eee2" />
          <stop offset="1" stopColor="#efe2cf" />
        </linearGradient>
        <clipPath id="windowClip">
          <rect x={300} y={50} width={400} height={262} rx={6} />
        </clipPath>
        <radialGradient id="screenGlow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#9bd5ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#9bd5ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ---------------- room shell ---------------- */}
      <rect width={W} height={FLOOR_Y} fill="url(#wallGrad)" />
      <rect y={FLOOR_Y} width={W} height={H - FLOOR_Y} fill="url(#floorGrad)" />
      {[492, 520, 556, 600].map((y) => (
        <line key={y} x1={0} x2={W} y1={y} y2={y} stroke="#b4875b" strokeWidth={1.2} opacity={0.55} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={i * 90 - 40} x2={i * 110 - 105} y1={FLOOR_Y} y2={H} stroke="#b4875b" strokeWidth={1} opacity={0.3} />
      ))}
      <rect y={FLOOR_Y - 10} width={W} height={12} fill="#e4d3bb" />

      {/* ---------------- window with a Bali view ---------------- */}
      <g clipPath="url(#windowClip)">
        <motion.rect x={300} y={50} width={400} height={262} fill="url(#sky)" key={time} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} />
        {night &&
          [
            [330, 70],
            [380, 95],
            [450, 65],
            [520, 110],
            [560, 70],
            [660, 130],
            [690, 72],
            [420, 140],
            [340, 150],
          ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} fill="#fff" opacity={0.8} />)}
        <motion.circle
          initial={false}
          animate={{ cx: sky.sunPos[0], cy: sky.sunPos[1], r: sky.sunR }}
          transition={{ duration: 0.8 }}
          fill={sky.sun}
        />
        {time === "day" && (
          <g fill="#ffffff" opacity={0.9}>
            <ellipse cx={560} cy={110} rx={36} ry={11} />
            <ellipse cx={585} cy={102} rx={22} ry={10} />
            <ellipse cx={345} cy={160} rx={26} ry={8} />
          </g>
        )}
        {/* Mount Agung in the distance */}
        <path d="M520 262 L600 175 Q612 166 624 175 L712 262 Z" fill={night ? "#1d2a52" : time === "sunset" ? "#6c4f86" : "#7ca7bf"} />
        <rect x={300} y={255} width={400} height={60} fill={sky.sea} />
        {[268, 280, 294].map((y, i) => (
          <path key={y} d={`M${310 + i * 20} ${y} q 12 -4 24 0 M${450 + i * 30} ${y + 4} q 12 -4 24 0 M${600 - i * 15} ${y} q 12 -4 24 0`} stroke="#ffffff" strokeOpacity={night ? 0.2 : 0.5} strokeWidth={1.5} fill="none" />
        ))}
        {/* palms */}
        {[
          [318, 1],
          [688, -1],
        ].map(([x, dir]) => (
          <g key={x} fill={sky.palm} stroke={sky.palm}>
            <path d={`M${x} 315 Q${x + dir * 10} 220 ${x + dir * 28} 150`} strokeWidth={7} fill="none" />
            {[-60, -20, 20, 60, 100, 140].map((a) => (
              <path
                key={a}
                d="M0 0 C 20 -10 45 -6 62 10 C 42 2 20 2 0 0 Z"
                transform={`translate(${x + dir * 28} 150) rotate(${dir > 0 ? a : 180 - a}) `}
                strokeWidth={1}
              />
            ))}
          </g>
        ))}
      </g>
      <rect x={300} y={50} width={400} height={262} rx={6} fill="none" stroke="#ffffff" strokeWidth={12} />
      <line x1={500} x2={500} y1={50} y2={312} stroke="#ffffff" strokeWidth={8} />
      <rect x={288} y={310} width={424} height={12} rx={3} fill="#f8f4ee" />

      {/* ---------------- wall decor ---------------- */}
      <AnimatePresence>
        {has("lights") && (
          <Pick key="lights" id="lights" onPick={onPick} interactive={interactive}>
            <Drop>
              <FairyLightsArt glow={night || time === "sunset"} />
            </Drop>
          </Pick>
        )}
        {has("whiteboard") && (
          <motion.g key="whiteboard" transform="translate(150 228)">
            <Pick id="whiteboard" onPick={onPick} interactive={interactive}>
              <Drop>
                <WhiteboardArt />
              </Drop>
            </Pick>
          </motion.g>
        )}
      </AnimatePresence>

      {/* ---------------- floor, back to front ---------------- */}
      <AnimatePresence>
        {has("rug") && (
          <g key="rug" transform="translate(500 578)">
            <Pick id="rug" onPick={onPick} interactive={interactive}>
              <motion.g initial={{ scaleX: 0.3, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={spring}>
                <RugArt />
              </motion.g>
            </Pick>
          </g>
        )}
        {has("surfboard") && (
          <g key="surfboard" transform="translate(922 500)">
            <Pick id="surfboard" onPick={onPick} interactive={interactive}>
              <Drop>
                <ellipse cx={0} cy={2} rx={44} ry={6} fill="#000" opacity={0.12} />
                <SurfboardArt />
              </Drop>
            </Pick>
          </g>
        )}
        {has("monstera") && (
          <g key="monstera" transform="translate(178 528)">
            <Pick id="monstera" onPick={onPick} interactive={interactive}>
              <Drop>
                <ellipse cx={0} cy={2} rx={52} ry={8} fill="#000" opacity={0.12} />
                <MonsteraArt />
              </Drop>
            </Pick>
          </g>
        )}
      </AnimatePresence>

      {/* desk shadow */}
      <motion.ellipse initial={false} animate={{ rx: half + 20 }} cx={DESK_X} cy={DESK_Y - 8} ry={16} fill="#000" opacity={0.1} transition={spring} />

      {/* desk */}
      <g transform={`translate(${DESK_X} ${DESK_Y})`}>
        <Pick id={desk.id} onPick={onPick} interactive={interactive}>
          <AnimatePresence>
            <Pop key={desk.id}>
              <DeskArt id={desk.id} half={half} h={h} />
            </Pop>
          </AnimatePresence>
        </Pick>
      </g>

      {/* everything standing on the desk top moves with it */}
      <motion.g initial={false} animate={{ y: surfaceY }} transition={spring}>
        <g transform={`translate(${DESK_X} 0) scale(${fit})`}>
          {renderItems("back")}
          {renderItems("front")}
        </g>
      </motion.g>

      {/* chair */}
      <motion.g initial={false} animate={{ x: chairX, y: chairY }} transition={spring}>
        <g>
          <ellipse cx={0} cy={0} rx={100} ry={10} fill="#000" opacity={0.13} />
          <Pick id={config.chair} onPick={onPick} interactive={interactive}>
            <AnimatePresence>
              <Pop key={config.chair}>
                <ChairArt id={config.chair} />
              </Pop>
            </AnimatePresence>
          </Pick>
        </g>
      </motion.g>

      <AnimatePresence>
        {has("beanbag") && (
          <g key="beanbag" transform="translate(862 626)">
            <Pick id="beanbag" onPick={onPick} interactive={interactive}>
              <Drop>
                <ellipse cx={0} cy={2} rx={110} ry={9} fill="#000" opacity={0.12} />
                <BeanBagArt />
              </Drop>
            </Pick>
          </g>
        )}
      </AnimatePresence>

      {/* ---------------- lighting ---------------- */}
      <motion.rect
        width={W}
        height={H}
        pointerEvents="none"
        initial={false}
        animate={{
          opacity: night ? 0.52 : time === "sunset" ? 0.16 : 0,
          fill: night ? "#0a1030" : "#ff7b3a",
        }}
        transition={{ duration: 0.6 }}
        style={{ mixBlendMode: "multiply" }}
      />
      {night && (
        <g pointerEvents="none" style={{ mixBlendMode: "screen" }}>
          <motion.g initial={false} animate={{ y: surfaceY }} transition={spring}>
            <g transform={`translate(${DESK_X} 0)`}>
              {monitorBoxes.map((b, i) => (
                <ellipse key={i} cx={b.x} cy={-b.h * 0.6} rx={b.w * 0.75} ry={b.h * 0.7} fill="url(#screenGlow)" />
              ))}
              {lampX !== null && (
                <g transform={`translate(${lampX} 0)`}>
                  <LampLight />
                </g>
              )}
            </g>
          </motion.g>
          {has("lights") && <FairyLightsArt glow />}
        </g>
      )}
      {time === "sunset" && (
        <rect x={300} y={50} width={400} height={262} fill="#ffb36b" opacity={0.18} pointerEvents="none" style={{ mixBlendMode: "screen" }} />
      )}
    </svg>
  );
}
