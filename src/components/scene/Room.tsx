"use client";

import { motion } from "motion/react";
import type { TimeOfDay } from "@/lib/store";

export const W = 1000;
export const H = 640;
const FLOOR_Y = 470;

const SKY: Record<TimeOfDay, { stops: string[]; sea: string; sun: string; sunPos: [number, number]; sunR: number; palm: string }> = {
  day: { stops: ["#5fb4ea", "#a9dcf7", "#e3f5fd"], sea: "#2b9cc6", sun: "#ffe07a", sunPos: [395, 105], sunR: 26, palm: "#2f6b45" },
  sunset: { stops: ["#5c4a9b", "#f0767a", "#ffc879"], sea: "#7a5e98", sun: "#ffb057", sunPos: [520, 250], sunR: 38, palm: "#3b2a3f" },
  night: { stops: ["#070d24", "#16224a", "#2a3a6c"], sea: "#141f42", sun: "#f3f0dc", sunPos: [610, 95], sunR: 18, palm: "#0d1426" },
};

const STARS = [
  [330, 70],
  [380, 95],
  [450, 65],
  [520, 110],
  [560, 70],
  [660, 130],
  [690, 72],
  [420, 140],
  [340, 150],
];

/** The empty room: wall, wooden floor and a window looking out over Bali. */
export function Room({ time }: { time: TimeOfDay }) {
  const sky = SKY[time];
  const night = time === "night";
  return (
    <>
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
        {night && STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} fill="#fff" opacity={0.8} />)}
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
          <path
            key={y}
            d={`M${310 + i * 20} ${y} q 12 -4 24 0 M${450 + i * 30} ${y + 4} q 12 -4 24 0 M${600 - i * 15} ${y} q 12 -4 24 0`}
            stroke="#ffffff"
            strokeOpacity={night ? 0.2 : 0.5}
            strokeWidth={1.5}
            fill="none"
          />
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
    </>
  );
}
