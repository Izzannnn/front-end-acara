import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Fragment, useEffect, useRef, useState } from "react";
import { FiArrowRight, FiBell, FiCheck, FiPlay } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { DrawnMark, Magnetic, Sticker } from "./LandingFx";
import {
  focusRing,
  primaryButton,
  secondaryButton,
  Sparkle,
} from "./LandingUI";

const BARCODE_WIDTHS = [
  2, 1, 3, 1, 2, 2, 1, 3, 2, 1, 2, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3,
];

const Barcode = () => {
  return (
    <div aria-hidden="true" className="flex h-7 items-stretch gap-[2px]">
      {BARCODE_WIDTHS.map((width, index) => (
        <span
          key={`${width}-${index}`}
          className="block rounded-[1px] bg-ink"
          style={{ width: `${width}px` }}
        />
      ))}
    </div>
  );
};

const HeroPoster = () => {
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[26px] bg-ink p-5 text-cream shadow-[0_35px_80px_-28px_rgba(23,19,16,0.65)] ring-1 ring-white/10 sm:p-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(251,114,33,0.4),transparent_48%)]"
      />
      <Image
        src="/images/events/festival-2026.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 320px, 63vw"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-ink/50 via-brand/10 to-ink/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-ink via-ink/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute -left-16 -top-14 h-44 w-44 rounded-full border-[16px] border-cream/10"
      />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.26em] text-cream/60 sm:text-[9px]">
          <span>TixLy Presents</span>
          <span>&copy; 2026</span>
        </div>

        <div className="relative pb-1">
          <p className="font-serif text-sm italic text-cream/80">
            Thank God It&apos;s
          </p>
          <p className="mt-1 text-[60px] font-black leading-[0.78] tracking-[-0.09em] text-cream sm:text-[68px]">
            TGIF
          </p>
          <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.34em] text-cream sm:text-[10px]">
            Festival 2026
          </p>
        </div>

        <div className="flex items-end justify-between border-t border-cream/20 pt-3 text-[8px] uppercase tracking-[0.16em] text-cream/70">
          <span>25—26 Juli 2026</span>
          <span className="text-right">
            GWK Cultural Park
            <br />
            Bali
          </span>
        </div>
      </div>
    </div>
  );
};

const HeroVisual = () => {
  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[500px] sm:h-[520px] lg:h-[570px]">
      <div
        aria-hidden="true"
        className="absolute right-2 top-7 h-56 w-56 rounded-full bg-brand/20 blur-3xl sm:top-10 sm:h-72 sm:w-72"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 left-0 h-32 w-32 bg-[radial-gradient(#D9C7B4_1.2px,transparent_1.2px)] bg-[size:14px_14px] opacity-70 sm:h-40 sm:w-40"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 right-9 h-24 w-24 rounded-full border border-brand/30"
      />

      <Sparkle className="absolute left-[7%] top-[1%] h-7 w-7 text-brand sm:h-8 sm:w-8" />
      <Sparkle className="absolute bottom-[34%] right-[1%] h-4 w-4 text-ink/20 sm:h-5 sm:w-5" />

      <div
        data-hero-card
        className="absolute left-[1%] top-[5%] z-10 w-[63%] max-w-[320px] -rotate-[4deg] transition duration-500 hover:rotate-0"
      >
        <HeroPoster />
      </div>

      <div
        data-hero-card
        className="absolute bottom-0 right-0 z-20 w-[68%] max-w-[320px] rotate-[3deg] rounded-[22px] border border-[#E8DACC] bg-[#FFFCF8] p-4 shadow-[0_28px_60px_-22px_rgba(23,19,16,0.45)] transition duration-500 hover:rotate-0 sm:p-5"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tracking-[-0.03em] text-ink">
            <span className="h-3.5 w-3.5 rotate-[-8deg] rounded-[4px] bg-brand" />
            TixLy
          </span>
          <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#9A8D80]">
            E-Ticket
          </span>
        </div>

        <div className="my-3 border-t border-dashed border-[#DED2C5]" />

        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink text-center text-[10px] font-black leading-[0.95] text-cream">
            TG
            <br />
            IF
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight text-ink">
              Thank God It&apos;s Festival 2026
            </p>
            <p className="mt-1 text-[10px] text-[#8B7D70]">Oleh Perunggu</p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.12em] text-[#9A8D80]">
          <span>25—26 Jul 2026</span>
          <span className="h-1 w-1 rounded-full bg-[#D8C9BA]" />
          <span>GWK, Bali</span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-4 border-t border-dashed border-[#DED2C5] pt-3">
          <div>
            <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#9A8D80]">
              Admit one
            </p>
            <p className="mt-1 font-mono text-[10px] font-semibold text-ink">
              TIX-2026-0042
            </p>
          </div>
          <Barcode />
        </div>
      </div>

      <div
        data-hero-float
        className="absolute right-0 top-[5%] z-30 flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/90 px-3 py-2.5 shadow-[0_16px_35px_-15px_rgba(23,19,16,0.35)] backdrop-blur md:right-[-2%]"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#E9F6ED] text-[#2E8A4C]">
          <FiCheck aria-hidden="true" className="h-4 w-4" />
        </span>
        <div className="whitespace-nowrap">
          <p className="text-[9px] text-[#8B7D70]">Check-in berhasil</p>
          <p className="text-[11px] font-semibold text-ink">
            Gerbang A &middot; 19:42
          </p>
        </div>
      </div>

      <div
        data-hero-float
        className="absolute bottom-[15%] left-[-2%] z-30 hidden items-center gap-2.5 rounded-2xl bg-ink px-3.5 py-3 text-cream shadow-[0_18px_40px_-18px_rgba(23,19,16,0.7)] sm:flex"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white">
          <FiBell aria-hidden="true" className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[9px] text-cream/60">Pengingat H-1</p>
          <p className="text-[11px] font-semibold">TGIF dimulai besok</p>
        </div>
      </div>
    </div>
  );
};

const TRUST_AVATARS = [
  { initial: "A", className: "bg-[#F5C6A5] text-[#7A3B15]" },
  { initial: "R", className: "bg-[#C8D8C4] text-[#375139]" },
  { initial: "K", className: "bg-[#D5C8E8] text-[#493666]" },
  { initial: "S", className: "bg-[#F2D895] text-[#6B5213]" },
];

type HeroRole = "penonton" | "organizer";

const HERO_ROLES = {
  penonton: {
    tab: "Saya Penonton",
    title: "Cari acara seru, pesan tiketnya tanpa",
    mark: "ribet.",
    description:
      "Dari festival musik hingga pertemuan komunitas, temukan acara yang paling kamu tunggu. Pilih tiket, bayar dengan aman, dan langsung dapat e-ticket di TixLy.",
    primary: { label: "Jelajahi Event", href: "#event" },
    secondary: { label: "Cara Pesan Tiket", href: "#panduan" },
  },
  organizer: {
    tab: "Saya Organizer",
    title: "Bikin event, jual tiket, pantau semuanya",
    mark: "real-time.",
    description:
      "Halaman event gratis, dasbor penjualan langsung, kode promo, dan check-in pengunjung. Fokus ke acaranya, urusan tiket biar TixLy yang bantu.",
    primary: { label: "Daftar sebagai Organizer", href: "/auth/register" },
    secondary: { label: "Lihat Fitur Organizer", href: "#organizer" },
  },
};

const FLAP_WORDS = ["KONSER", "FESTIVAL", "PAMERAN"];

/* Papan split-flap ala papan keberangkatan: jumlah kotak mengikuti panjang kata. */
const FlapBoard = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % FLAP_WORDS.length),
      2600,
    );
    return () => clearInterval(id);
  }, []);

  const chars = FLAP_WORDS[index].split("");

  return (
    <>
      <span className="sr-only">{FLAP_WORDS.join(", ").toLowerCase()}</span>
      <motion.span
        layout
        aria-hidden="true"
        className="inline-flex gap-[3px] [perspective:400px]"
      >
        <AnimatePresence initial={false}>
          {chars.map((char, i) =>
            char === " " ? (
              // spasi = jeda, bukan kotak kosong
              <motion.span key={i} layout className="w-2" />
            ) : (
              <motion.span
                key={i}
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative grid h-8 w-[22px] place-items-center overflow-hidden rounded-[5px] border-2 border-ink bg-white font-display text-[13px] font-bold text-ink after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-ink/20 sm:w-6"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={`${index}-${i}`}
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: 90, opacity: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.045 }}
                    className="col-start-1 row-start-1"
                  >
                    {char}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            ),
          )}
        </AnimatePresence>
      </motion.span>
    </>
  );
};

const LandingHero = () => {
  const scope = useRef<HTMLElement>(null);
  const [role, setRole] = useState<HeroRole>("penonton");
  const content = HERO_ROLES[role];
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), {
    stiffness: 120,
    damping: 18,
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero-word]", {
            rotateX: -90,
            yPercent: 40,
            opacity: 0,
            transformOrigin: "50% 100%",
            duration: 0.7,
            stagger: 0.06,
            ease: "back.out(1.7)",
            clearProps: "transform,opacity",
          })
          .from(
            "[data-hero-item]",
            {
              y: 36,
              opacity: 0,
              duration: 0.8,
              stagger: 0.1,
              clearProps: "transform,opacity",
            },
            "-=0.6",
          )
          .from(
            "[data-hero-card]",
            {
              y: 80,
              opacity: 0,
              duration: 1,
              stagger: 0.15,
              // kembalikan ke kelas Tailwind (rotate + hover:rotate-0)
              clearProps: "transform,opacity",
            },
            "-=0.7",
          )
          .from(
            "[data-hero-float]",
            {
              scale: 0.6,
              opacity: 0,
              duration: 0.6,
              stagger: 0.12,
              ease: "back.out(1.8)",
            },
            "-=0.4",
          )
          .add(() => {
            gsap.to("[data-hero-float]", {
              y: -10,
              duration: 2.2,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              stagger: 0.6,
            });
          });
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id="beranda"
      className="relative scroll-mt-24 overflow-hidden bg-cream pb-14 pt-[122px] sm:pb-20 sm:pt-[142px] lg:pb-24 lg:pt-[158px]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-44 -top-44 h-[610px] w-[610px] rounded-full bg-[#FFE7D3] opacity-80 blur-[110px]" />
        <div className="absolute left-[-6%] top-[58%] h-64 w-64 bg-[radial-gradient(#E2D2C0_1.1px,transparent_1.1px)] bg-[size:16px_16px] opacity-60" />
        <div className="absolute left-1/2 top-24 hidden h-[420px] w-px bg-gradient-to-b from-transparent via-[#E8D9C9] to-transparent lg:block" />
      </div>

      <div className="relative mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8">
          <div>
            <div
              data-hero-item
              className="mb-6 inline-flex flex-wrap items-center gap-3"
            >
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#7E6F60]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
                Sekarang di TixLy
              </span>
              <FlapBoard />
            </div>
            <br />
            <div
              data-hero-item
              role="tablist"
              aria-label="Pilih peran"
              className="inline-flex rounded-full border border-[#E7D9C9] bg-white/70 p-1 backdrop-blur"
            >
              {(Object.keys(HERO_ROLES) as HeroRole[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={role === key}
                  onClick={() => setRole(key)}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                    role === key
                      ? "text-white"
                      : "text-[#6F6256] hover:text-ink",
                    focusRing,
                  )}
                >
                  {role === key && (
                    <motion.span
                      layoutId="hero-role-pill"
                      className="absolute inset-0 rounded-full bg-brand shadow-[0_10px_24px_-12px_rgba(251,114,33,0.9)]"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative">{HERO_ROLES[key].tab}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="mt-7 max-w-[700px] font-display text-[clamp(2.5rem,6vw,4.7rem)] font-extrabold leading-[1.04] tracking-[-0.04em] text-ink [perspective:700px]">
                  {content.title.split(" ").map((word, i) => (
                    <Fragment key={`${word}-${i}`}>
                      <span data-hero-word className="inline-block">
                        {word}
                      </span>{" "}
                    </Fragment>
                  ))}
                  <span data-hero-word className="inline-block text-brand">
                    <DrawnMark delay={0.9}>{content.mark}</DrawnMark>
                  </span>
                </h1>

                <p
                  data-hero-item
                  className="mt-6 max-w-[540px] text-[16px] leading-[1.75] text-[#6F6256] sm:text-[17px]"
                >
                  {content.description}
                </p>

                <div
                  data-hero-item
                  className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <Magnetic className="w-full sm:w-auto">
                    <Link
                      href={content.primary.href}
                      className={cn(primaryButton, focusRing, "group w-full")}
                    >
                      {content.primary.label}
                      <FiArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </Magnetic>
                  <Magnetic strength={0.2} className="w-full sm:w-auto">
                    <Link
                      href={content.secondary.href}
                      className={cn(
                        secondaryButton,
                        focusRing,
                        "group w-full justify-start bg-transparent pl-2.5 pr-5 sm:bg-white/70",
                      )}
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand transition-transform duration-300 group-hover:scale-105">
                        <FiPlay
                          aria-hidden="true"
                          className="ml-0.5 h-3.5 w-3.5"
                        />
                      </span>
                      {content.secondary.label}
                    </Link>
                  </Magnetic>
                </div>
              </motion.div>
            </AnimatePresence>

            <div
              data-hero-item
              className="mt-10 flex flex-col gap-4 border-t border-[#E9DDCF] pt-6 sm:flex-row sm:items-center sm:gap-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {TRUST_AVATARS.map((avatar) => (
                    <span
                      key={avatar.initial}
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-full border-2 border-cream text-[10px] font-bold",
                        avatar.className,
                      )}
                    >
                      {avatar.initial}
                    </span>
                  ))}
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-cream bg-ink text-[9px] font-bold text-cream">
                    +9
                  </span>
                </div>
                <p className="max-w-[190px] text-[11px] leading-relaxed text-[#7E6F60]">
                  Dipercaya penonton dari berbagai jenis event.
                </p>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-[#E9DDCF] sm:block"
              />

              <p className="flex items-center gap-2 text-[11px] font-medium text-[#7E6F60]">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-[#E9F6ED] text-[#2E8A4C]">
                  <FiCheck aria-hidden="true" className="h-2.5 w-2.5" />
                </span>
                Pembayaran aman &amp; tiket resmi
              </p>
            </div>
          </div>

          <div
            className="relative [perspective:1200px] lg:pl-4"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onMouseLeave={() => {
              mx.set(0);
              my.set(0);
            }}
          >
            <motion.div style={{ rotateX, rotateY }}>
              <HeroVisual />
            </motion.div>

            <Sticker rotate={-12} className="left-[38%] top-0 hidden sm:block">
              <span className="relative grid h-24 w-24 place-items-center rounded-full bg-brand text-white shadow-[0_18px_35px_-15px_rgba(251,114,33,0.9)]">
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full animate-[spin_14s_linear_infinite]"
                >
                  <defs>
                    <path
                      id="sticker-circle"
                      d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0"
                    />
                  </defs>
                  <text className="fill-white text-[10.5px] font-bold uppercase tracking-[0.2em]">
                    <textPath href="#sticker-circle">
                      Tiket resmi ✦ Tiket resmi ✦
                    </textPath>
                  </text>
                </svg>
                <span className="text-lg font-black">100%</span>
              </span>
            </Sticker>

            <Sticker
              rotate={8}
              className="bottom-[-10px] left-[6%] hidden sm:block"
            >
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-brand bg-white px-4 py-2 text-xs font-bold text-ink shadow-[0_14px_30px_-16px_rgba(23,19,16,0.4)]">
                <Sparkle className="h-3.5 w-3.5 text-brand" />
                Seret aku!
              </span>
            </Sticker>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
