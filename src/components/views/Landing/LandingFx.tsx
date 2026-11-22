import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import { cn } from "@/utils/cn";

import { Sparkle } from "./LandingUI";

const usePointerFine = () => {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return fine;
};

/* Garis progres scroll di paling atas halaman. */
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-brand via-[#FFA25F] to-brand"
    />
  );
};

/* Cincin kursor yang mengikuti mouse & membesar di atas link/tombol. Hanya desktop. */
export const CustomCursor = () => {
  const fine = usePointerFine();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!fine) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHover(!!(e.target as Element)?.closest?.("a, button, [data-cursor]"));
    };
    const press = () => setDown(true);
    const release = () => setDown(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        className="pointer-events-none fixed left-0 top-0 z-[70]"
      >
        <motion.div
          style={{ x: "-50%", y: "-50%" }}
          animate={{
            width: hover ? 64 : 34,
            height: hover ? 64 : 34,
            scale: down ? 0.8 : 1,
            backgroundColor: hover
              ? "rgba(251,114,33,0.14)"
              : "rgba(251,114,33,0)",
          }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className="rounded-full border-2 border-brand"
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-[70]"
      >
        <div className="-ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-brand" />
      </motion.div>
    </>
  );
};

/* Elemen yang "tertarik" ke arah kursor. */
export const Magnetic = (props: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) => {
  const { children, strength = 0.35, className } = props;
  const x = useSpring(0, { stiffness: 220, damping: 15 });
  const y = useSpring(0, { stiffness: 220, damping: 15 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ x, y }}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
};

/* Kartu miring 3D mengikuti posisi mouse, dengan kilau. */
export const TiltCard = (props: {
  children: ReactNode;
  className?: string;
}) => {
  const { children, className } = props;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [10, -10]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), {
    stiffness: 200,
    damping: 20,
  });
  const glare = useTransform(
    [px, py],
    ([gx, gy]) =>
      `radial-gradient(circle at ${(gx as number) * 100}% ${(gy as number) * 100}%, rgba(255,255,255,0.55), transparent 55%)`,
  );

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className={cn("[perspective:1000px]", className)}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group/tilt relative h-full"
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{ background: glare }}
          className="pointer-events-none absolute inset-0 rounded-[26px] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover/tilt:opacity-100"
        />
      </motion.div>
    </div>
  );
};

/* Stiker yang bisa di-drag lalu memantul kembali. */
export const Sticker = (props: {
  children: ReactNode;
  className?: string;
  rotate?: number;
}) => {
  const { children, className, rotate = 0 } = props;

  return (
    <motion.div
      data-cursor
      drag
      dragSnapToOrigin
      dragElastic={0.6}
      dragTransition={{ bounceStiffness: 300, bounceDamping: 12 }}
      initial={{ rotate }}
      whileHover={{ scale: 1.08, rotate: rotate + 6 }}
      whileDrag={{ scale: 1.15, rotate: rotate - 8, cursor: "grabbing" }}
      className={cn(
        "absolute z-40 cursor-grab touch-none select-none",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

const BAND_WORDS = [
  "Festival",
  "Konser",
  "Jual Tiket",
  "Komunitas",
  "Beli Tiket",
  "Bikin Event",
  "Pameran",
];

const BandRow = (props: {
  baseVelocity: number;
  className: string;
  wordClassName: string;
}) => {
  const { baseVelocity, className, wordClassName } = props;
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  });
  const factor = useTransform(velocity, [-1500, 0, 1500], [-5, 0, 5], {
    clamp: false,
  });
  const skewX = useTransform(velocity, [-2000, 2000], [12, -12]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(1);
  const reduce = useReducedMotion();

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = direction.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    move += direction.current * move * f;
    baseX.set(baseX.get() + move);
  });

  const words = (
    <div className="flex shrink-0 items-center">
      {BAND_WORDS.map((word) => (
        <span key={word} className="flex items-center">
          <span className={wordClassName}>{word}</span>
          <Sparkle className="mx-6 h-5 w-5 shrink-0 sm:mx-8 sm:h-7 sm:w-7" />
        </span>
      ))}
    </div>
  );

  return (
    <div className={cn("overflow-hidden py-4 sm:py-5", className)}>
      <motion.div style={{ x, skewX }} className="flex w-max">
        {words}
        <div aria-hidden="true" className="flex">
          {words}
        </div>
      </motion.div>
    </div>
  );
};

/* Dua pita teks bersilangan, kecepatan & kemiringannya mengikuti scroll. */
export const KineticBand = () => {
  return (
    <section
      aria-label="Kategori event di TixLy"
      className="relative overflow-hidden bg-cream py-14 sm:py-20"
    >
      <div className="-rotate-[3deg] scale-[1.06]">
        <BandRow
          baseVelocity={-3}
          className="border-y-2 border-dashed border-ink/50 bg-brand text-ink shadow-[0_20px_40px_-20px_rgba(251,114,33,0.8)]"
          wordClassName="whitespace-nowrap font-display text-3xl font-extrabold uppercase tracking-[-0.04em] sm:text-5xl"
        />
      </div>
      <div className="-mt-3 rotate-[2deg] scale-[1.06]">
        <BandRow
          baseVelocity={2.5}
          className="border-y-2 border-dashed border-ink/25 bg-brand-soft text-brand"
          wordClassName="whitespace-nowrap font-serif text-3xl italic text-ink sm:text-5xl"
        />
      </div>
    </section>
  );
};

const MARK_PATHS = {
  circle:
    "M8 34 C 6 14, 60 4, 110 8 C 160 12, 196 22, 192 40 C 188 60, 120 70, 70 66 C 26 62, 4 50, 12 30 C 18 18, 50 10, 90 9",
  underline: "M4 14 C 40 4, 80 18, 120 9 C 150 3, 175 12, 196 7",
};

/* Coretan tangan (lingkaran / garis bawah) yang tergambar sendiri saat terlihat. */
export const DrawnMark = (props: {
  children: ReactNode;
  variant?: keyof typeof MARK_PATHS;
  delay?: number;
}) => {
  const { children, variant = "circle", delay = 0.6 } = props;
  const isCircle = variant === "circle";

  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox={isCircle ? "0 0 200 76" : "0 0 200 20"}
        preserveAspectRatio="none"
        className={cn(
          "pointer-events-none absolute text-brand",
          isCircle
            ? "-inset-x-[12%] -inset-y-[22%] h-[144%] w-[124%]"
            : "-bottom-[0.18em] left-0 h-[0.35em] w-full",
        )}
      >
        <motion.path
          d={MARK_PATHS[variant]}
          fill="none"
          stroke="currentColor"
          strokeWidth={isCircle ? 3.5 : 5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay, ease: "easeInOut" }}
        />
      </svg>
    </span>
  );
};
