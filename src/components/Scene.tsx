"use client";

import { AnimatePresence, motion } from "motion/react";
import { Config, DESK_BY_ID } from "@/lib/catalog";
import { PlacedItem, layoutDesk } from "@/lib/layout";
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
  MonitorArt,
  MonsteraArt,
  RugArt,
  SIT_H,
  STAND_H,
  SurfboardArt,
  WebcamArt,
  WhiteboardArt,
} from "./art";
import { H, Room, W } from "./scene/Room";
import { Drop, OnPick, Pick, Pop, spring } from "./scene/wrappers";

const DESK_X = 500;
const DESK_Y = 540;

/** Artwork for one item standing on the desk top. */
function DeskItemArt({ item }: { item: PlacedItem }) {
  switch (item.id) {
    case "mon24":
    case "mon27":
    case "mon34":
      return <MonitorArt id={item.id} variant={item.variant} />;
    case "webcam":
      return (
        <g transform={`translate(0 ${-(item.lift ?? 0)})`}>
          <WebcamArt />
        </g>
      );
    case "laptopstand":
      return <LaptopStandArt />;
    case "keyboard":
      return <KeyboardArt />;
    case "lamp":
      return <LampArt />;
    case "headphones":
      return <HeadphonesArt />;
    case "fan":
      return <FanArt />;
    case "deskplant":
      return <DeskPlantArt />;
    default:
      return null;
  }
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
  onPick?: OnPick;
  interactive?: boolean;
  className?: string;
}) {
  const desk = DESK_BY_ID[config.desk] ?? DESK_BY_ID.bamboo;
  const half = desk.half;
  const isStanding = standing && desk.adjustable;
  const h = isStanding ? STAND_H : SIT_H;
  const surfaceY = DESK_Y - h - DESK_TOP;
  const { items, lampXs, monitorBoxes } = layoutDesk(half, config.acc);
  const has = (id: string) => (config.acc[id] ?? 0) > 0;
  const night = time === "night";
  // The chair stands ~1 m closer to the viewer than the desk. Seen from eye height that puts it lower
  // in the frame (its wheels drop out of shot), so a real 120 cm chair doesn't hide the desk top.
  // It always sits in the middle of the desk and rolls aside when you stand.
  const chairX = isStanding ? DESK_X - half - 70 : DESK_X;
  const chairY = isStanding ? 640 : 690;

  /** A floor or wall item at a fixed spot, with an optional contact shadow. */
  const placed = (id: string, x: number, y: number, art: React.ReactNode, shadow?: [number, number]) =>
    has(id) && (
      <g key={id} transform={`translate(${x} ${y})`}>
        <Pick id={id} onPick={onPick} interactive={interactive}>
          <Drop>
            {shadow && <ellipse cx={0} cy={2} rx={shadow[0]} ry={shadow[1]} fill="#000" opacity={0.12} />}
            {art}
          </Drop>
        </Pick>
      </g>
    );

  const deskItems = (layer: PlacedItem["layer"]) => (
    <AnimatePresence>
      {items
        .filter((it) => it.layer === layer)
        .map((it) => (
          <motion.g key={it.key} initial={false} animate={{ x: it.x }} transition={spring}>
            <Pick id={it.id} onPick={onPick} interactive={interactive}>
              <Drop>
                <DeskItemArt item={it} />
                {/* red base under anything that hangs off the desk */}
                {it.overhang && (
                  <rect x={it.overhang[0]} y={-3} width={it.overhang[1] - it.overhang[0]} height={6} rx={3} fill="#ff6b4a" opacity={0.85} pointerEvents="none" />
                )}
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
        <radialGradient id="screenGlow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#9bd5ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#9bd5ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <Room time={time} />

      {/* ---------------- wall decor ---------------- */}
      <AnimatePresence>
        {has("lights") && (
          <Pick key="lights" id="lights" onPick={onPick} interactive={interactive}>
            <Drop>
              <FairyLightsArt glow={night || time === "sunset"} />
            </Drop>
          </Pick>
        )}
        {placed("whiteboard", 150, 228, <WhiteboardArt />)}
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
        {placed("surfboard", 922, 500, <SurfboardArt />, [44, 6])}
        {placed("monstera", 178, 528, <MonsteraArt />, [52, 8])}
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
        <g transform={`translate(${DESK_X} 0)`}>
          {deskItems("back")}
          {deskItems("front")}
        </g>
      </motion.g>

      {/* chair */}
      <motion.g initial={false} animate={{ x: chairX, y: chairY }} transition={spring}>
        <ellipse cx={0} cy={0} rx={100} ry={10} fill="#000" opacity={0.13} />
        <Pick id={config.chair} onPick={onPick} interactive={interactive}>
          <AnimatePresence>
            <Pop key={config.chair}>
              <ChairArt id={config.chair} />
            </Pop>
          </AnimatePresence>
        </Pick>
      </motion.g>

      <AnimatePresence>{placed("beanbag", 862, 626, <BeanBagArt />, [110, 9])}</AnimatePresence>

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
              {lampXs.map((x) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <LampLight />
                </g>
              ))}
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
