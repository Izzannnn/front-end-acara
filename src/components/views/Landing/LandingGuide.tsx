import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import {
  FiArrowUpRight,
  FiCheck,
  FiCreditCard,
  FiSearch,
  FiSmartphone,
} from "react-icons/fi";

import { cn } from "@/utils/cn";

import { Eyebrow, focusRing } from "./LandingUI";

const GUIDE_STEPS = [
  {
    number: "01",
    title: "Cari event favoritmu",
    description:
      "Jelajahi festival, konser, atau acara komunitas yang sesuai dengan minatmu.",
    note: "Ratusan pilihan event",
    icon: FiSearch,
  },
  {
    number: "02",
    title: "Pilih & bayar tiket",
    description:
      "Tentukan kategori tiket, pakai kode promo, dan bayar dengan metode favoritmu.",
    note: "Pembayaran aman",
    icon: FiCreditCard,
  },
  {
    number: "03",
    title: "Tunjukkan e-ticket",
    description:
      "QR code langsung tersedia di ponsel. Datang, pindai, dan nikmati acaranya.",
    note: "Check-in lebih cepat",
    icon: FiSmartphone,
  },
];

gsap.registerPlugin(ScrollTrigger);

const LandingGuide = () => {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // garis oranye "terisi" mengikuti scroll
        gsap.fromTo(
          "[data-guide-line]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-guide-grid]",
              start: "top 75%",
              end: "bottom 60%",
              scrub: 0.6,
            },
          },
        );
        gsap.from("[data-guide-step]", {
          y: 70,
          opacity: 0,
          rotate: (i: number) => [-6, 4, -3][i] ?? 0,
          duration: 0.9,
          ease: "back.out(1.4)",
          stagger: 0.18,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: "[data-guide-grid]", start: "top 80%" },
        });
        gsap.from("[data-guide-number]", {
          rotateY: 180,
          scale: 0.4,
          duration: 0.8,
          ease: "back.out(2)",
          stagger: 0.18,
          delay: 0.25,
          scrollTrigger: { trigger: "[data-guide-grid]", start: "top 80%" },
        });
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id="panduan"
      className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/4 h-64 w-40 bg-[radial-gradient(#E2D2C0_1.1px,transparent_1.1px)] bg-[size:16px_16px] opacity-50"
      />

      <div className="relative mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-20">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-[700px]">
            <Eyebrow>Cara pesan tiket</Eyebrow>
            <h2 className="mt-5 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-ink sm:text-[2.6rem] lg:text-[2.9rem]">
              Dari cari event sampai masuk gerbang, dalam{" "}
              <span className="font-serif font-normal italic text-brand">
                tiga langkah.
              </span>
            </h2>
          </div>

          <div className="max-w-[300px]">
            <p className="text-[13px] leading-[1.8] text-[#6F6256]">
              Tidak perlu ribet. Pesan tiket dalam hitungan menit dan akses
              e-ticket kapan saja dari ponselmu.
            </p>
            <Link
              href="#event"
              className={cn(
                "group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-brand",
                focusRing,
                "rounded-md",
              )}
            >
              Jelajahi Event
              <FiArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        <div data-guide-grid className="relative mt-12">
          <div
            aria-hidden="true"
            className="absolute left-[8%] right-[8%] top-10 hidden border-t border-dashed border-[#DCCDBD] md:block"
          />
          <div
            data-guide-line
            aria-hidden="true"
            className="absolute left-[8%] right-[8%] top-[39px] hidden h-[3px] origin-left rounded-full bg-brand md:block"
          />

          <div className="relative grid gap-4 md:grid-cols-3">
            {GUIDE_STEPS.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  data-guide-step
                  className="group rounded-[26px] border border-[#E9DDCF] bg-[#FFFCF8] p-6 transition duration-500 hover:-translate-y-1 hover:border-[#D9C7B4] hover:shadow-[0_24px_50px_-35px_rgba(70,45,20,0.4)] sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span
                      data-guide-number
                      className="grid h-12 w-12 place-items-center rounded-full border border-[#F0DFCE] bg-brand-soft text-sm font-black text-brand"
                    >
                      {step.number}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-[#EDE2D5] text-[#9A8D80] transition duration-300 group-hover:border-brand/30 group-hover:text-brand">
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="mt-8 text-lg font-bold tracking-[-0.02em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.8] text-[#6F6256]">
                    {step.description}
                  </p>

                  <p className="mt-6 flex items-center gap-2 border-t border-[#EDE2D5] pt-4 text-[10px] font-medium text-[#8B7D70]">
                    <FiCheck
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-brand"
                    />
                    {step.note}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingGuide;
