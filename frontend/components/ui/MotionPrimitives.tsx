"use client";

import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle compositor-only entrance (opacity + small translateY).
 * Respects prefers-reduced-motion and never blocks interaction.
 */
export function SurfaceReveal({ children, className, delay = 0 }: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.28, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface CartBadgePopProps {
  count: number;
}

/**
 * Tactile spring pop badge when cart count changes.
 * Starts from scale(0.88) — never scale(0) — per Emil Kowalski rules.
 */
export function CartBadgePop({ count }: CartBadgePopProps) {
  const prefersReduced = useReducedMotion();

  if (count <= 0) return null;

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={count}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
        transition={{ type: "spring", duration: 0.32, bounce: 0.25 }}
        className="absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-[var(--accent-brand)] rounded-full border border-white tabular-nums shadow-xs"
      >
        {count}
      </motion.span>
    </AnimatePresence>
  );
}

interface OriginPopoverProps {
  open: boolean;
  origin?: "top-left" | "top-right";
  className?: string;
  children: React.ReactNode;
}

/**
 * Origin-aware dropdown/popover animation scaling from trigger anchor (0.96 -> 1).
 */
export function OriginPopover({
  open,
  origin = "top-left",
  className,
  children,
}: OriginPopoverProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -2 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          style={{
            transformOrigin: origin === "top-right" ? "top right" : "top left",
          }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
