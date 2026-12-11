"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useInView,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { cn } from "@/lib/utils";

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function BlurFade({
  children,
  className,
  delay = 0,
  yOffset = 8,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.3, delay, ease: EASE_OUT }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(193, 0, 7, 0.14)",
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const background = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("relative overflow-hidden", className)}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{ background }}
        />
      )}
      {children}
    </div>
  );
}

export function BorderBeam({
  className,
  duration = 10,
}: {
  className?: string;
  duration?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]",
        className
      )}
    >
      <div
        className="absolute aspect-square w-[160%] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-[spin_10s_linear_infinite]"
        style={{
          animationDuration: `${duration}s`,
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 275deg, #C10007 315deg, #FFD500 345deg, transparent 360deg)",
        }}
      />
    </div>
  );
}

export function NumberTicker({
  value,
  formatter,
  className,
}: {
  value: number;
  formatter?: (val: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const prefersReduced = useReducedMotion();

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 36,
    stiffness: 180,
  });

  useEffect(() => {
    if (inView) {
      motionValue.set(value);
    }
  }, [inView, value, motionValue]);

  useEffect(() => {
    if (prefersReduced && ref.current) {
      ref.current.textContent = formatter
        ? formatter(value)
        : new Intl.NumberFormat("vi-VN").format(Math.round(value));
      return;
    }

    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatter
          ? formatter(Math.round(latest))
          : new Intl.NumberFormat("vi-VN").format(Math.round(latest));
      }
    });
  }, [springValue, formatter, value, prefersReduced]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formatter
        ? formatter(value)
        : new Intl.NumberFormat("vi-VN").format(Math.round(value))}
    </span>
  );
}

/**
 * GearVN-style compact black countdown tiles: [ 01 ] : [ 07 ] : [ 16 ]
 */
export function FlashCountdown({
  initialSeconds = 1 * 3600 + 7 * 60 + 16,
  className,
}: {
  initialSeconds?: number;
  className?: string;
}) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(id);
  }, [initialSeconds]);

  const hrs = String(Math.floor(remaining / 3600)).padStart(2, "0");
  const mins = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Còn lại ${hrs} giờ ${mins} phút ${secs} giây`}
    >
      <span className="inline-flex items-center justify-center min-w-[30px] h-[28px] px-1.5 rounded-[4px] bg-[#0A0A0A] text-white font-mono text-sm font-bold leading-none tabular-nums">
        {hrs}
      </span>
      <span className="font-bold text-[#0A0A0A] text-sm leading-none">:</span>
      <span className="inline-flex items-center justify-center min-w-[30px] h-[28px] px-1.5 rounded-[4px] bg-[#0A0A0A] text-white font-mono text-sm font-bold leading-none tabular-nums">
        {mins}
      </span>
      <span className="font-bold text-[#0A0A0A] text-sm leading-none">:</span>
      <span className="inline-flex items-center justify-center min-w-[30px] h-[28px] px-1.5 rounded-[4px] bg-[#0A0A0A] text-white font-mono text-sm font-bold leading-none tabular-nums">
        {secs}
      </span>
    </div>
  );
}
