import { motion } from "framer-motion";
import Link from "next/link";
import { FiArrowRight, FiCheck } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { DrawnMark } from "./LandingFx";
import {
  Eyebrow,
  focusRing,
  primaryButton,
  secondaryButton,
  Sparkle,
} from "./LandingUI";

const AUDIENCES = [
  {
    tag: "Untuk penonton",
    title: "Datang, nikmati, ulangi.",
    accent: "nikmati,",
    description:
      "Temukan festival, konser, dan acara komunitas favoritmu. Pesan tiket resmi dalam hitungan menit.",
    points: [
      "Tiket resmi & aman",
      "E-ticket langsung di ponsel",
      "Pengingat sebelum acara",
    ],
    cta: { label: "Mulai Cari Event", href: "#event" },
    warm: false,
  },
  {
    tag: "Untuk organizer",
    title: "Buat event, kami urus tiketnya.",
    accent: "kami urus",
    description:
      "Jual tiket, pantau penjualan real-time, dan check-in pengunjung dari satu dasbor.",
    points: [
      "Halaman event gratis",
      "Dasbor penjualan real-time",
      "Pencairan dana cepat",
    ],
    cta: { label: "Jadi Organizer", href: "/auth/register" },
    warm: true,
  },
];

const LandingAudience = () => {
  return (
    <section
      id="gabung"
      className="relative scroll-mt-24 bg-cream py-20 sm:py-24"
    >
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-20">
        <motion.div
          className="mx-auto max-w-[900px] text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <Eyebrow className="justify-center">Gabung di TixLy</Eyebrow>
          <h2 className="mt-6 text-[clamp(1.9rem,4.4vw,3.6rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink">
            Satu tempat untuk yang{" "}
            <DrawnMark variant="underline">menonton</DrawnMark> dan yang{" "}
            <DrawnMark variant="underline" delay={0.9}>
              bikin acaranya.
            </DrawnMark>
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {AUDIENCES.map((item, index) => {
            const [before, after] = item.title.split(item.accent);

            return (
              <motion.div
                key={item.tag}
                initial={{ opacity: 0, y: 50, rotate: index ? 2 : -2 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                whileHover={{ y: -6 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  delay: index * 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "relative overflow-hidden rounded-[24px] border-2 border-ink p-7 text-ink shadow-[6px_6px_0_0_#171310] sm:p-9",
                  item.warm
                    ? "bg-gradient-to-br from-brand-soft via-[#FFE9D8] to-[#FFDCC2]"
                    : "bg-[#FFFCF8]",
                )}
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl",
                    item.warm ? "bg-white/70" : "bg-brand/10",
                  )}
                />
                <span
                  aria-hidden="true"
                  className="absolute right-7 top-5 font-display text-6xl font-extrabold text-brand/20 sm:right-9"
                >
                  0{index + 1}
                </span>

                <div className="relative">
                  <Eyebrow>{item.tag}</Eyebrow>
                  <h3 className="mt-5 max-w-[420px] text-[1.7rem] font-extrabold leading-[1.1] tracking-[-0.04em] sm:text-[2rem]">
                    {before}
                    <span className="font-serif font-normal italic text-brand">
                      {item.accent}
                    </span>
                    {after}
                  </h3>
                  <p
                    className={cn(
                      "mt-4 max-w-[460px] text-[14px] leading-[1.8]",
                      "text-[#6F6256]",
                    )}
                  >
                    {item.description}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className={cn(
                          "flex items-center gap-2.5 text-[13px] font-medium",
                          "text-ink",
                        )}
                      >
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-brand/15 text-brand">
                          <FiCheck aria-hidden="true" className="h-3 w-3" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  {/* garis sobekan tiket dengan lubang di kedua sisi */}
                  <div
                    aria-hidden="true"
                    className="relative my-7 border-t-2 border-dashed border-ink/25"
                  >
                    <span className="absolute -left-11 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border-2 border-ink bg-cream sm:-left-[52px]" />
                    <span className="absolute -right-11 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border-2 border-ink bg-cream sm:-right-[52px]" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                      href={item.cta.href}
                      className={cn(
                        item.warm ? primaryButton : secondaryButton,
                        focusRing,
                        "group",
                      )}
                    >
                      {item.cta.label}
                      <FiArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </Link>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A8D80]">
                      <Sparkle className="h-3 w-3 text-brand" />
                      Admit one · No. 0{index + 1}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LandingAudience;
