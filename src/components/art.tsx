"use client";

/**
 * Hand-drawn SVG artwork for every product.
 * Convention: each piece is drawn around its bottom-centre anchor (0,0); "up" is negative y.
 * The same components render the big scene and the small catalogue thumbnails.
 */

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Scale: everything at desk depth is drawn at 3 scene units per real cm (see PX_PER_CM in catalog).
 * Desk top surface: 74 cm sitting, 118 cm standing; top thickness 3 cm.
 */
export const DESK_TOP = 9;
export const SIT_H = 74 * 3 - DESK_TOP; // 213
export const STAND_H = 118 * 3 - DESK_TOP; // 345

const spring = { type: "spring" as const, stiffness: 110, damping: 18 };

/* ----------------------------------------------------------------- Shared defs */

export function ArtDefs() {
  return (
    <defs>
      <pattern id="weave" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="10" height="10" fill="#c99a5b" />
        <rect width="5" height="10" fill="#b8854a" />
        <rect y="0" width="10" height="2" fill="#a57238" opacity=".6" />
      </pattern>
      <pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#26282c" />
        <path d="M0 0L6 6M6 0L0 6" stroke="#3c3f45" strokeWidth="1" />
      </pattern>
      <linearGradient id="oak" x1="0" x2="1">
        <stop offset="0" stopColor="#c58b52" />
        <stop offset=".5" stopColor="#d49c62" />
        <stop offset="1" stopColor="#bd8149" />
      </linearGradient>
      <linearGradient id="leather" x1="0" x2="1">
        <stop offset="0" stopColor="#4e2c1f" />
        <stop offset=".5" stopColor="#6d3f2b" />
        <stop offset="1" stopColor="#4e2c1f" />
      </linearGradient>
      <radialGradient id="ballShine" cx=".35" cy=".3" r=".75">
        <stop offset="0" stopColor="#7fe0d4" />
        <stop offset=".6" stopColor="#2fa39a" />
        <stop offset="1" stopColor="#1d746d" />
      </radialGradient>
      <radialGradient id="lampLight" cx=".5" cy="0" r="1">
        <stop offset="0" stopColor="#fff3b0" stopOpacity=".9" />
        <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
      </radialGradient>
      <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
      <filter id="blur3" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
  );
}

/* ----------------------------------------------------------------------- Desks */

function Leg({ x, w, h, fill, instant }: { x: number; w: number; h: number; fill: string; instant?: boolean }) {
  return (
    <motion.rect
      x={x - w / 2}
      width={w}
      fill={fill}
      initial={false}
      animate={{ y: -h, height: h }}
      transition={instant ? { duration: 0 } : spring}
    />
  );
}

function Top({ h, instant, children }: { h: number; instant?: boolean; children: ReactNode }) {
  return (
    <motion.g initial={false} animate={{ y: -h }} transition={instant ? { duration: 0 } : spring}>
      {children}
    </motion.g>
  );
}

export function BambooDesk({ half = 180 }: { half?: number; h?: number; instant?: boolean }) {
  const h = SIT_H;
  const legX = half - 16;
  const joints = [0.25, 0.55, 0.85];
  return (
    <g>
      {/* back legs, further away so they end higher */}
      <rect x={-legX + 22} y={-h} width={9} height={h - 26} fill="#a67a3e" />
      <rect x={legX - 31} y={-h} width={9} height={h - 26} fill="#a67a3e" />
      <rect x={-legX + 20} y={-60} width={2 * legX - 40} height={6} fill="#b88748" />
      {[-legX, legX].map((x) => (
        <g key={x}>
          <rect x={x - 7} y={-h} width={14} height={h} rx={3} fill="#cfa063" />
          {joints.map((j) => (
            <rect key={j} x={x - 8} y={-h * j} width={16} height={3} rx={1.5} fill="#a97d42" />
          ))}
        </g>
      ))}
      <g transform={`translate(0 ${-h})`}>
        <rect x={-half + 14} y={0} width={2 * half - 28} height={12} fill="#b88748" />
        <rect x={40} y={2} width={110} height={9} rx={2} fill="#a67a3e" />
        <rect x={85} y={5} width={20} height={3} rx={1.5} fill="#ecd3a6" />
        <rect x={-half} y={-DESK_TOP} width={2 * half} height={DESK_TOP} rx={3} fill="#dcb174" />
        <rect x={-half} y={-DESK_TOP} width={2 * half} height={3} rx={1.5} fill="#ecc993" />
        {[-6, -3].map((y) => (
          <line key={y} x1={-half + 6} x2={half - 6} y1={y} y2={y} stroke="#c49455" strokeWidth={1} />
        ))}
      </g>
    </g>
  );
}

export function MechanicalDesk({ half = 210, h = SIT_H, instant }: { half?: number; h?: number; instant?: boolean }) {
  const cx = half - 40;
  return (
    <g>
      {[-cx, cx].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-20} rx={34} ry={4} fill="#4b5058" />
          <Leg x={x} w={18} h={h} fill="#aab0b8" instant={instant} />
          <rect x={x - 13} y={-100} width={26} height={100} rx={2} fill="#8d939b" />
          <rect x={x - 38} y={-9} width={76} height={9} rx={4.5} fill="#5f656d" />
        </g>
      ))}
      <Top h={h} instant={instant}>
        <rect x={-cx} y={0} width={2 * cx} height={10} fill="#7d838b" />
        {/* hand crank */}
        <g transform={`translate(${cx + 12} 8)`}>
          <rect x={0} y={-2} width={22} height={4} fill="#6b7078" />
          <rect x={18} y={-2} width={4} height={26} rx={2} fill="#6b7078" />
          <rect x={14} y={20} width={12} height={8} rx={3} fill="#2c2f33" />
        </g>
        <rect x={-half} y={-DESK_TOP} width={2 * half} height={DESK_TOP} rx={3} fill="#f4f2ee" />
        <rect x={-half} y={-4} width={2 * half} height={4} rx={2} fill="#d9d5ce" />
      </Top>
    </g>
  );
}

export function DualMotorDesk({ half = 240, h = SIT_H, instant }: { half?: number; h?: number; instant?: boolean }) {
  const cx = half - 45;
  const cm = h > (SIT_H + STAND_H) / 2 ? 118 : 74;
  return (
    <g>
      {[-cx, cx].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-22} rx={38} ry={4} fill="#1d1e21" />
          <Leg x={x} w={22} h={h} fill="#3a3c42" instant={instant} />
          <rect x={x - 16} y={-105} width={32} height={105} rx={2} fill="#26272b" />
          <rect x={x - 44} y={-10} width={88} height={10} rx={5} fill="#1d1e21" />
        </g>
      ))}
      <Top h={h} instant={instant}>
        <rect x={-cx} y={0} width={2 * cx} height={12} fill="#26272b" />
        {/* control panel with live height read-out */}
        <g transform={`translate(${half - 100} 2)`}>
          <rect width={58} height={16} rx={4} fill="#111214" />
          <text x={8} y={12} fontSize={10} fontFamily="monospace" fill="#5eead4">
            {cm}cm
          </text>
          <circle cx={48} cy={8} r={3} fill="#3f4147" />
        </g>
        <rect x={-half} y={-DESK_TOP - 2} width={2 * half} height={DESK_TOP + 2} rx={3} fill="url(#oak)" />
        <rect x={-half} y={-4} width={2 * half} height={4} rx={2} fill="#9c6634" />
        {[-0.6, -0.15, 0.35].map((f) => (
          <path
            key={f}
            d={`M${half * f} ${-7} q 40 -2 90 0`}
            stroke="#b07440"
            strokeWidth={1}
            fill="none"
            opacity={0.6}
          />
        ))}
      </Top>
    </g>
  );
}

export function DeskArt({ id, half, h, instant }: { id: string; half?: number; h?: number; instant?: boolean }) {
  if (id === "mechanical") return <MechanicalDesk half={half} h={h} instant={instant} />;
  if (id === "dualmotor") return <DualMotorDesk half={half} h={h} instant={instant} />;
  return <BambooDesk half={half} />;
}

/* ---------------------------------------------------------------------- Chairs */

function StarBase({ color = "#2a2b2f", wheel = "#151517" }: { color?: string; wheel?: string }) {
  return (
    <g>
      <path d="M0 -30 L-72 -10 M0 -30 L72 -10 M0 -30 L-34 -4 M0 -30 L34 -4" stroke={color} strokeWidth={9} strokeLinecap="round" />
      {[-74, 74, -36, 36].map((x) => (
        <circle key={x} cx={x} cy={x === -36 || x === 36 ? -6 : -8} r={8} fill={wheel} />
      ))}
    </g>
  );
}

export function MeshChair() {
  return (
    <g>
      <StarBase />
      <rect x={-6} y={-95} width={12} height={66} rx={3} fill="#9aa0a6" />
      <rect x={-78} y={-118} width={156} height={26} rx={12} fill="#2f3136" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 74 - 5} y={-160} width={10} height={44} rx={3} fill="#3a3d42" />
          <rect x={s * 74 - 22} y={-166} width={44} height={10} rx={5} fill="#1f2023" />
        </g>
      ))}
      <rect x={-9} y={-132} width={18} height={20} fill="#3a3d42" />
      <path
        d="M-62 -122 C-78 -170 -74 -205 -58 -222 Q0 -236 58 -222 C74 -205 78 -170 62 -122 Q0 -112 -62 -122 Z"
        fill="url(#mesh)"
        stroke="#141416"
        strokeWidth={6}
      />
      <path d="M-52 -160 Q0 -150 52 -160" stroke="#4b4f56" strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={-4} y={-240} width={8} height={18} fill="#3a3d42" />
      <rect x={-40} y={-252} width={80} height={18} rx={9} fill="#26282c" stroke="#141416" strokeWidth={3} />
    </g>
  );
}

export function RattanChair() {
  return (
    <g>
      {/* back legs */}
      <rect x={-52} y={-90} width={8} height={70} fill="#7a4c22" />
      <rect x={44} y={-90} width={8} height={70} fill="#7a4c22" />
      {/* front legs */}
      <rect x={-68} y={-92} width={11} height={92} rx={3} fill="#8a5a2b" />
      <rect x={57} y={-92} width={11} height={92} rx={3} fill="#8a5a2b" />
      <rect x={-64} y={-40} width={128} height={6} fill="#8a5a2b" />
      {/* seat + cushion */}
      <rect x={-78} y={-104} width={156} height={16} rx={8} fill="#8a5a2b" />
      <rect x={-74} y={-116} width={148} height={16} rx={8} fill="#f1e4cc" />
      {/* woven back */}
      <path
        d="M-80 -108 C-92 -160 -70 -212 0 -216 C70 -212 92 -160 80 -108 Z"
        fill="url(#weave)"
        stroke="#8a5a2b"
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <path d="M-62 -125 C-70 -165 -52 -196 0 -198 C52 -196 70 -165 62 -125" stroke="#8a5a2b" strokeWidth={3} fill="none" opacity={0.7} />
      {/* armrests */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 80} -112 C${s * 96} -130 ${s * 96} -150 ${s * 82} -158`} stroke="#8a5a2b" strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

export function ExecutiveChair() {
  return (
    <g>
      <StarBase color="#b9bec4" wheel="#2a2b2f" />
      <rect x={-7} y={-98} width={14} height={68} rx={3} fill="#c9ced3" />
      <rect x={-82} y={-122} width={164} height={30} rx={14} fill="#4e2c1f" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 80 - 6} y={-164} width={12} height={46} rx={4} fill="#b9bec4" />
          <rect x={s * 80 - 24} y={-174} width={48} height={14} rx={7} fill="#3d2318" />
        </g>
      ))}
      <path
        d="M-66 -124 C-80 -180 -76 -232 -56 -256 Q0 -272 56 -256 C76 -232 80 -180 66 -124 Q0 -114 -66 -124 Z"
        fill="url(#leather)"
        stroke="#2f1a11"
        strokeWidth={4}
      />
      {[-150, -180, -210, -236].map((y) => (
        <path key={y} d={`M-58 ${y} Q0 ${y + 8} 58 ${y}`} stroke="#3d2318" strokeWidth={2.5} fill="none" opacity={0.8} />
      ))}
      {[-150, -180, -210].map((y) =>
        [-30, 0, 30].map((x) => <circle key={`${x}${y}`} cx={x} cy={y - 13} r={2.2} fill="#2f1a11" />),
      )}
    </g>
  );
}

export function BallChair() {
  return (
    <g>
      <circle cx={0} cy={-62} r={62} fill="url(#ballShine)" />
      <path d="M-58 -82 Q0 -55 58 -82" stroke="#1d746d" strokeWidth={2} fill="none" opacity={0.6} />
      <path d="M-50 -28 Q0 -55 50 -28" stroke="#1d746d" strokeWidth={2} fill="none" opacity={0.6} />
      <ellipse cx={-22} cy={-96} rx={16} ry={9} fill="#ffffff" opacity={0.35} />
    </g>
  );
}

export function ChairArt({ id }: { id: string }) {
  // drawings are scaled to real sizes at 3 units/cm
  if (id === "rattan") return <g transform="scale(1.18)"><RattanChair /></g>; // 85 cm tall, 60 cm wide
  if (id === "executive") return <g transform="scale(1.3 1.38)"><ExecutiveChair /></g>; // 125 cm tall
  if (id === "ball") return <g transform="scale(1.57)"><BallChair /></g>; // Ø 65 cm
  return <g transform="scale(1.3 1.43)"><MeshChair /></g>; // 120 cm tall incl. headrest, 66 cm wide
}

/* --------------------------------------------------------------------- Screens */

export const MONITOR_DIMS: Record<string, { w: number; h: number; curved?: boolean }> = {
  // real panel sizes: 24" 54×32 cm, 27" 61×36 cm, 34" 21:9 81×36 cm
  mon24: { w: 162, h: 96 },
  mon27: { w: 183, h: 108 },
  mon34: { w: 243, h: 108, curved: true },
};
export const MONITOR_NECK = 36; // screen sits ~12 cm above the desk

function ScreenContent({ variant }: { variant: number }) {
  if (variant === 1)
    return (
      <>
        <rect width="100" height="60" fill="#0f172a" />
        <polyline points="5,45 18,38 28,41 40,28 52,32 64,18 76,22 90,10 96,12" fill="none" stroke="#34d399" strokeWidth="1.6" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={8 + i * 15} y={60 - 4 - ((i * 37) % 9) - 3} width="8" height={((i * 37) % 9) + 3} fill="#38bdf8" opacity=".8" />
        ))}
        <rect x="5" y="4" width="30" height="4" rx="1" fill="#64748b" />
      </>
    );
  if (variant === 2)
    return (
      <>
        <rect width="100" height="60" fill="#1f2a44" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${4 + (i % 2) * 48} ${4 + Math.floor(i / 2) * 27})`}>
            <rect width="44" height="24" rx="2" fill={["#3b4d73", "#4b3b63", "#3b6355", "#634b3b"][i]} />
            <ellipse cx="22" cy="10" rx="4" ry="5" fill="#f2c9a0" />
            <rect x="14" y="16" width="16" height="8" rx="3" fill={["#f59e0b", "#60a5fa", "#f472b6", "#a3e635"][i]} />
          </g>
        ))}
      </>
    );
  return (
    <>
      <rect width="100" height="60" fill="#1e1e2e" />
      <rect width="18" height="60" fill="#181825" />
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i}>
          <rect x={22 + (i % 3) * 4} y={5 + i * 6} width={10 + ((i * 13) % 20)} height="2.4" rx="1" fill={["#f38ba8", "#89b4fa", "#a6e3a1", "#f9e2af", "#cba6f7"][i % 5]} />
          <rect x={36 + (i % 3) * 4 + ((i * 13) % 20)} y={5 + i * 6} width={8 + ((i * 7) % 18)} height="2.4" rx="1" fill="#cdd6f4" opacity=".6" />
        </g>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x="3" y={5 + i * 8} width="11" height="2" rx="1" fill="#585b70" />
      ))}
    </>
  );
}

export function MonitorArt({ id, variant = 0 }: { id: string; variant?: number }) {
  const d = MONITOR_DIMS[id] ?? MONITOR_DIMS.mon24;
  const top = -MONITOR_NECK - d.h;
  const bezel = d.curved
    ? `M${-d.w / 2} ${top} Q0 ${top + 7} ${d.w / 2} ${top} L${d.w / 2} ${-MONITOR_NECK} Q0 ${-MONITOR_NECK + 7} ${-d.w / 2} ${-MONITOR_NECK} Z`
    : undefined;
  return (
    <g>
      <rect x={-34} y={-6} width={68} height={6} rx={3} fill="#2b2d31" />
      <rect x={-6} y={-MONITOR_NECK - 4} width={12} height={MONITOR_NECK} fill="#3a3d42" />
      {bezel ? (
        <path d={bezel} fill="#141518" />
      ) : (
        <rect x={-d.w / 2} y={top} width={d.w} height={d.h} rx={4} fill="#141518" />
      )}
      <svg x={-d.w / 2 + 5} y={top + 5} width={d.w - 10} height={d.h - 12} viewBox="0 0 100 60" preserveAspectRatio="none">
        <ScreenContent variant={variant} />
      </svg>
    </g>
  );
}

/* ------------------------------------------------------------------- Desk gear */

export function LaptopStandArt() {
  return (
    <g>
      <path d="M-34 0 L-26 -44 M34 0 L26 -44" stroke="#b8bdc4" strokeWidth={5} strokeLinecap="round" />
      <rect x={-40} y={-4} width={80} height={4} rx={2} fill="#b8bdc4" />
      <path d="M-46 -40 L46 -47" stroke="#c9ced4" strokeWidth={6} strokeLinecap="round" />
      {/* laptop (user's own), 14" ≈ 31 × 20 cm */}
      <path d="M-46 -46 L46 -53 L46 -50 L-46 -43 Z" fill="#9ca3af" />
      <g transform="rotate(-4)">
        <rect x={-46} y={-116} width={92} height={62} rx={4} fill="#2a2c31" />
        <svg x={-42} y={-112} width={84} height={53} viewBox="0 0 100 60" preserveAspectRatio="none">
          <ScreenContent variant={2} />
        </svg>
      </g>
    </g>
  );
}

export function KeyboardArt() {
  return (
    <g>
      {/* full-size keyboard 44 cm, mouse 6 cm wide */}
      <path d="M-66 0 L66 0 L62 -10 L-62 -10 Z" fill="#e5e7eb" stroke="#c4c8ce" strokeWidth={1.5} />
      {[0, 1, 2].map((r) =>
        Array.from({ length: 14 }).map((_, i) => (
          <rect key={`${r}-${i}`} x={-58 + i * 8.3 + r * 0.6} y={-8 + r * 2.6} width={6} height={1.8} rx={0.8} fill="#9ca3af" />
        )),
      )}
      <ellipse cx={86} cy={-5} rx={9} ry={6} fill="#d1d5db" stroke="#b5bac1" strokeWidth={1.2} />
      <line x1={86} x2={86} y1={-11} y2={-6} stroke="#9ca3af" strokeWidth={1} />
    </g>
  );
}

export function LampArt({ on = false }: { on?: boolean }) {
  return (
    <g>
      <ellipse cx={0} cy={-4} rx={24} ry={6} fill="#e5e7eb" stroke="#c4c8ce" />
      <path d="M0 -6 L-12 -92 L-64 -118" stroke="#d1d5db" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={-12} cy={-92} r={5} fill="#9ca3af" />
      <g transform="translate(-68 -118) rotate(18)">
        <rect x={-26} y={-7} width={52} height={14} rx={7} fill="#e5e7eb" stroke="#c4c8ce" />
        <rect x={-22} y={5} width={44} height={4} rx={2} fill={on ? "#fff7c2" : "#f3f4f6"} />
      </g>
    </g>
  );
}

export function LampLight() {
  return (
    <g>
      <path d="M-96 -114 L-40 -98 L30 0 L-156 0 Z" fill="url(#lampLight)" opacity={0.75} filter="url(#blur8)" />
      <ellipse cx={-68} cy={-108} rx={26} ry={6} fill="#fff7c2" filter="url(#blur3)" />
    </g>
  );
}

export function WebcamArt() {
  return (
    <g>
      <path d="M-6 0 L6 0 L3 -4 L-3 -4Z" fill="#26282c" />
      <rect x={-16} y={-17} width={32} height={14} rx={7} fill="#1f2023" />
      <circle cx={0} cy={-10} r={4.5} fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
      <circle cx={11} cy={-10} r={1.5} fill="#22c55e" />
    </g>
  );
}

export function HeadphonesArt() {
  return (
    <g transform="scale(0.75)">
      <ellipse cx={0} cy={-3} rx={22} ry={5} fill="#3a3d42" />
      <rect x={-3} y={-96} width={6} height={94} fill="#4b4f56" />
      <rect x={-16} y={-100} width={32} height={6} rx={3} fill="#4b4f56" />
      <path d="M-27 -62 C-29 -110 29 -110 27 -62" stroke="#1b1c1f" strokeWidth={8} fill="none" strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s === -1 ? -40 : 22} y={-78} width={18} height={34} rx={8} fill="#26282c" />
          <rect x={s === -1 ? -26 : 22} y={-74} width={4} height={26} rx={2} fill="#ff6b4a" />
        </g>
      ))}
    </g>
  );
}

export function FanArt() {
  return (
    <g>
      <ellipse cx={0} cy={-4} rx={22} ry={6} fill="#e5e7eb" stroke="#c4c8ce" />
      <rect x={-4} y={-46} width={8} height={42} fill="#d1d5db" />
      <circle cx={0} cy={-72} r={30} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={3} />
      <g transform="translate(0 -72)">
        <g className="animate-spin" style={{ transformBox: "fill-box", transformOrigin: "center", animationDuration: "0.5s" }}>
          {[0, 120, 240].map((r) => (
            <ellipse key={r} cx={0} cy={-13} rx={7} ry={13} fill="#7dd3fc" opacity={0.85} transform={`rotate(${r})`} />
          ))}
          <circle r={30} fill="none" />
        </g>
        <circle r={5} fill="#94a3b8" />
      </g>
      {[-20, -10, 0, 10, 20].map((x) => (
        <line key={x} x1={x} x2={x} y1={-72 - Math.sqrt(900 - x * x)} y2={-72 + Math.sqrt(900 - x * x)} stroke="#cbd5e1" strokeWidth={1} />
      ))}
    </g>
  );
}

export function DeskPlantArt() {
  return (
    <g>
      {[
        [-12, -44, -30],
        [12, -44, 30],
        [-4, -52, -8],
        [6, -50, 12],
        [0, -40, 0],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={7} ry={16} fill={i % 2 ? "#5aa469" : "#4c9a5f"} transform={`rotate(${r} ${x} ${y + 12})`} />
      ))}
      <path d="M-16 0 L16 0 L20 -26 L-20 -26 Z" fill="#c8693f" />
      <rect x={-23} y={-31} width={46} height={7} rx={2} fill="#d97b4e" />
    </g>
  );
}

/* ------------------------------------------------------------------------ Room */

export function MonsteraArt() {
  return (
    <g transform="scale(1.16)">
      <MonsteraInner />
    </g>
  );
}

function MonsteraInner() {
  const leaves: [number, number, number, number][] = [
    // x, y, rotate, scale
    [-40, -150, -50, 1.1],
    [35, -165, 40, 1.15],
    [-10, -200, -5, 1.2],
    [-55, -105, -80, 0.9],
    [55, -115, 75, 0.95],
    [10, -130, 15, 0.9],
  ];
  return (
    <g>
      {leaves.map(([x, y, r, s], i) => (
        <g key={i}>
          <path d={`M0 -72 Q${x * 0.5} ${(y - 72) / 2} ${x} ${y}`} stroke="#3f7f4a" strokeWidth={3} fill="none" />
          <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
            <path d="M0 0 C-30 -6 -40 -40 -22 -62 C-12 -74 12 -74 22 -62 C40 -40 30 -6 0 0 Z" fill={i % 2 ? "#2f7a46" : "#3a8f53"} />
            <path d="M0 0 L0 -66" stroke="#235c35" strokeWidth={1.6} />
            {[-1, 1].map((sd) =>
              [-18, -34, -50].map((yy) => (
                <path key={`${sd}${yy}`} d={`M${sd * 34} ${yy - 4} L${sd * 14} ${yy}`} stroke="#f3e9da" strokeWidth={2.4} strokeLinecap="round" opacity={0.9} />
              )),
            )}
          </g>
        </g>
      ))}
      <path d="M-42 0 L42 0 L50 -74 L-50 -74 Z" fill="#efe7da" />
      <rect x={-50} y={-78} width={100} height={10} rx={3} fill="#e2d6c3" />
      <path d="M-46 -40 L46 -40" stroke="#c56a43" strokeWidth={4} />
    </g>
  );
}

export function RugArt() {
  return (
    <g>
      {/* 200 cm wide */}
      <ellipse cx={0} cy={0} rx={300} ry={46} fill="#ead9bb" />
      <ellipse cx={0} cy={0} rx={278} ry={38} fill="none" stroke="#c56a43" strokeWidth={4} strokeDasharray="14 8" />
      <ellipse cx={0} cy={0} rx={222} ry={27} fill="none" stroke="#2f6f6a" strokeWidth={3} />
      <ellipse cx={0} cy={0} rx={156} ry={17} fill="none" stroke="#c56a43" strokeWidth={2} strokeDasharray="4 6" />
    </g>
  );
}

export function BeanBagArt() {
  return (
    <g transform="scale(1.22 1.36)">
      <path d="M-92 0 C-102 -42 -72 -96 -10 -100 C52 -104 96 -62 92 -12 C90 2 60 6 0 6 C-60 6 -90 4 -92 0 Z" fill="#e0a43b" />
      <path d="M-70 -20 C-40 -50 20 -55 70 -26" stroke="#c4862a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-30 -88 C-20 -70 -10 -64 6 -62" stroke="#c4862a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <ellipse cx={-30} cy={-72} rx={26} ry={12} fill="#f0c063" opacity={0.6} />
    </g>
  );
}

export function WhiteboardArt() {
  return (
    <g transform="scale(0.9)">
      <rect x={-86} y={-132} width={172} height={118} rx={4} fill="#ffffff" stroke="#cbd5e1" strokeWidth={6} />
      <rect x={-60} y={-14} width={120} height={8} rx={3} fill="#94a3b8" />
      <rect x={-40} y={-20} width={20} height={5} rx={2} fill="#2563eb" />
      <rect x={-14} y={-20} width={20} height={5} rx={2} fill="#dc2626" />
      {/* sketch: a tiny architecture diagram */}
      <rect x={-70} y={-118} width={40} height={22} rx={3} fill="none" stroke="#2563eb" strokeWidth={2} />
      <rect x={-10} y={-118} width={40} height={22} rx={3} fill="none" stroke="#2563eb" strokeWidth={2} />
      <rect x={-40} y={-70} width={40} height={22} rx={3} fill="none" stroke="#dc2626" strokeWidth={2} />
      <path d="M-30 -107 L-10 -107 M-50 -96 L-30 -70 M10 -96 L-10 -70" stroke="#334155" strokeWidth={1.5} />
      <path d="M-62 -107 h24 M-2 -107 h24 M-32 -59 h24" stroke="#64748b" strokeWidth={1.5} />
      <rect x={42} y={-120} width={28} height={26} fill="#fde68a" transform="rotate(4 56 -107)" />
      <rect x={44} y={-84} width={28} height={26} fill="#fbcfe8" transform="rotate(-5 58 -71)" />
      <path d="M48 -110 h14 M48 -104 h10 M50 -74 h14 M50 -68 h8" stroke="#78716c" strokeWidth={1.4} />
    </g>
  );
}

export const LIGHT_BULBS = Array.from({ length: 19 }).map((_, i) => {
  const x = 40 + i * 51;
  const seg = (x - 40) % 307; // three swags across the wall
  const sag = Math.sin((seg / 307) * Math.PI) * 42;
  return { x, y: 26 + sag };
});

export function FairyLightsArt({ glow = false }: { glow?: boolean }) {
  const d = `M40 26 Q193 110 347 26 Q500 110 654 26 Q807 110 961 26`;
  return (
    <g>
      <path d={d} stroke="#6b5b4b" strokeWidth={1.6} fill="none" />
      {LIGHT_BULBS.map((b, i) => (
        <g key={i}>
          {glow && <circle cx={b.x} cy={b.y + 6} r={14} fill="#ffd37a" opacity={0.55} filter="url(#blur8)" />}
          <circle cx={b.x} cy={b.y + 6} r={5} fill={glow ? "#fff1b8" : "#f6d98b"} stroke="#d1a54a" strokeWidth={1} />
        </g>
      ))}
    </g>
  );
}

export function SurfboardArt() {
  return (
    <g transform="rotate(6)">
      {/* 5'8" fish: 173 × 53 cm, swallow tail */}
      <path d="M-22 0 L0 -14 L22 0 C58 -60 66 -290 0 -398 C-66 -290 -58 -60 -22 0 Z" fill="#f7f1e3" stroke="#d6cbb5" strokeWidth={2} />
      <path d="M-14 -16 C-46 -100 -46 -290 0 -385" stroke="#ff6b4a" strokeWidth={6} fill="none" />
      <path d="M14 -16 C46 -100 46 -290 0 -385" stroke="#2fa39a" strokeWidth={6} fill="none" />
      <path d="M0 -20 L0 -392" stroke="#e7dcc4" strokeWidth={1.5} />
    </g>
  );
}

/* --------------------------------------------------------------- Product art */

export function ProductArt({ id }: { id: string }) {
  switch (id) {
    case "bamboo":
    case "mechanical":
    case "dualmotor":
      return <DeskArt id={id} instant />;
    case "rattan":
    case "mesh":
    case "executive":
    case "ball":
      return <ChairArt id={id} />;
    case "mon24":
      return <MonitorArt id={id} variant={0} />;
    case "mon27":
      return <MonitorArt id={id} variant={1} />;
    case "mon34":
      return <MonitorArt id={id} variant={1} />;
    case "laptopstand":
      return <LaptopStandArt />;
    case "keyboard":
      return <KeyboardArt />;
    case "lamp":
      return <LampArt on />;
    case "webcam":
      return <WebcamArt />;
    case "headphones":
      return <HeadphonesArt />;
    case "fan":
      return <FanArt />;
    case "deskplant":
      return <DeskPlantArt />;
    case "monstera":
      return <MonsteraArt />;
    case "rug":
      return <RugArt />;
    case "beanbag":
      return <BeanBagArt />;
    case "whiteboard":
      return <WhiteboardArt />;
    case "lights":
      return <FairyLightsArt glow />;
    case "surfboard":
      return <SurfboardArt />;
    default:
      return null;
  }
}
