import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

interface SparklePropTypes {
  className?: string;
}

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-cream";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand px-6 py-3.5 font-display text-[15px] font-bold text-ink shadow-[4px_4px_0_0_#171310] transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#171310] active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_0_#171310]";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-white px-6 py-3.5 font-display text-[15px] font-bold text-ink shadow-[4px_4px_0_0_#171310] transition-[transform,box-shadow,background-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-soft hover:shadow-[6px_6px_0_0_#171310] active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_0_#171310]";

export const Sparkle = (props: SparklePropTypes) => {
  const { className } = props;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0c.62 6.72 5.28 11.38 12 12-6.72.62-11.38 5.28-12 12-.62-6.72-5.28-11.38-12-12C6.72 11.38 11.38 6.72 12 0Z" />
    </svg>
  );
};

interface EyebrowPropTypes {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

export const Eyebrow = (props: EyebrowPropTypes) => {
  const { children, className, tone = "dark" } = props;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border border-[#E2D2C0] bg-white/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em]",
        tone === "light" ? "text-cream/60" : "text-[#7E6F60]",
        className,
      )}
    >
      <Sparkle className="h-3 w-3 text-brand" />
      {children}
    </span>
  );
};

interface RevealPropTypes {
  children: ReactNode;
  className?: string;
  delay?: number;
}

// Fade-up saat masuk viewport (Framer Motion), dipakai antar section.
export const Reveal = (props: RevealPropTypes) => {
  const { children, className, delay = 0 } = props;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};
