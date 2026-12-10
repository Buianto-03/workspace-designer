"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Category, PRODUCT_BY_ID } from "@/lib/catalog";

export const spring = { type: "spring" as const, stiffness: 110, damping: 18 };

export type OnPick = (c: Category, id: string) => void;

/** Makes a scene item clickable (jumps to it in the catalogue) and gives it a tooltip. */
export function Pick({
  id,
  onPick,
  interactive,
  children,
}: {
  id: string;
  onPick?: OnPick;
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
export function Drop({ children }: { children: ReactNode }) {
  return (
    <motion.g
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -30, opacity: 0, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 260, damping: 16 }}
    >
      {children}
    </motion.g>
  );
}

/** Springy swap animation for the desk and chair. */
export function Pop({ children }: { children: ReactNode }) {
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
