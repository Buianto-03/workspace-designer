"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Config, PRODUCT_BY_ID, encodeConfig, money } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { ProductArt } from "./art";

export function Thumb({ id, className = "" }: { id: string; className?: string }) {
  const p = PRODUCT_BY_ID[id];
  if (!p) return null;
  return (
    <svg viewBox={p.thumb.join(" ")} className={className} preserveAspectRatio="xMidYMid meet" aria-hidden>
      <ProductArt id={id} />
    </svg>
  );
}

export function Price({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`relative inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
          {money(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Toast() {
  const visible = useStore((s) => s.toast);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-8">
      <AnimatePresence>
        {visible && (
          <motion.div
            key={visible.n}
            initial={{ y: 20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-xl"
            role="status"
          >
            {visible.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const CONFETTI_COLORS = ["#ff6b4a", "#2fa39a", "#ffd166", "#5fb4ea", "#f472b6", "#a3e635"];

export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 90 }).map((_, i) => ({
      i,
      x: Math.random() * 100,
      d: 1.8 + Math.random() * 1.8,
      delay: Math.random() * 0.4,
      r: Math.random() * 720 - 360,
      drift: Math.random() * 30 - 15,
      w: 6 + Math.random() * 6,
      c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    })),
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.i}
          className="absolute top-0 block rounded-sm"
          style={{ left: `${p.x}%`, width: p.w, height: p.w * 0.45, background: p.c }}
          initial={{ y: -20, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: 700, x: `${p.drift}vw`, rotate: p.r, opacity: 0 }}
          transition={{ duration: p.d, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

function shareUrl(cfg: Config) {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("s", encodeConfig(cfg));
  return url.toString();
}

/** Copies a link that rebuilds this setup; falls back to a prompt where the clipboard is blocked. */
export async function copyShareLink(cfg: Config, onCopied: () => void) {
  const url = shareUrl(cfg);
  try {
    await navigator.clipboard.writeText(url);
    onCopied();
  } catch {
    window.prompt("Copy this link", url);
  }
}
