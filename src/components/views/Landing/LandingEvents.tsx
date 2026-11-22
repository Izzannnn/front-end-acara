import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  FiArrowUpRight,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiX,
} from "react-icons/fi";

import { cn } from "@/utils/cn";

import {
  LANDING_EVENTS,
  type EventTheme,
  type LandingEvent,
} from "./Landing.constants";
import {
  Eyebrow,
  focusRing,
  primaryButton,
  secondaryButton,
  Sparkle,
} from "./LandingUI";
import { TiltCard } from "./LandingFx";

const EVENT_IMAGES: Record<EventTheme, { src: string; alt: string }> = {
  tgif: {
    src: "/images/events/festival-2026.jpg",
    alt: "Kerumunan penonton di depan panggung festival yang bercahaya",
  },
  senja: {
    src: "/images/events/suara-senja.jpg",
    alt: "Mikrofon di atas panggung konser intim",
  },
  pasar: {
    src: "/images/events/pasar-kreatif-07.jpg",
    alt: "Pengunjung memadati aula pasar kreatif",
  },
};

const EventArtwork = (props: { theme: EventTheme; sizes?: string }) => {
  const {
    theme,
    sizes = "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw",
  } = props;
  const image = EVENT_IMAGES[theme];

  return (
    <div className="relative h-full overflow-hidden bg-ink">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent"
      />
    </div>
  );
};

interface EventModalPropTypes {
  event: LandingEvent;
  onClose: () => void;
}

const EventModal = (props: EventModalPropTypes) => {
  const { event, onClose } = props;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink/70 backdrop-blur-sm"
      />

      <div className="relative flex min-h-full items-center justify-center p-4 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-[#E9DDCF] bg-cream shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)]"
        >
          <button
            type="button"
            aria-label="Tutup detail event"
            onClick={onClose}
            className={cn(
              "absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white",
              focusRing,
            )}
          >
            <FiX aria-hidden="true" className="h-5 w-5" />
          </button>

          <div className="h-52 overflow-hidden sm:h-60">
            <EventArtwork theme={event.theme} />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-soft px-3 py-1 text-[10px] font-semibold text-brand-dark">
                {event.category}
              </span>
              <span className="text-[11px] text-[#8B7D70]">
                Oleh {event.organizer}
              </span>
            </div>

            <h3
              id="event-modal-title"
              className="mt-4 text-2xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-3xl"
            >
              {event.title}
            </h3>
            <p className="mt-3 text-sm leading-[1.8] text-[#6F6256]">
              {event.description}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E9DDCF] bg-white/60 p-3.5">
                <FiCalendar aria-hidden="true" className="h-4 w-4 text-brand" />
                <p className="mt-2.5 text-[9px] uppercase tracking-[0.16em] text-[#9A8D80]">
                  Tanggal
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {event.date}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E9DDCF] bg-white/60 p-3.5">
                <FiClock aria-hidden="true" className="h-4 w-4 text-brand" />
                <p className="mt-2.5 text-[9px] uppercase tracking-[0.16em] text-[#9A8D80]">
                  Waktu
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {event.time}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E9DDCF] bg-white/60 p-3.5">
                <FiMapPin aria-hidden="true" className="h-4 w-4 text-brand" />
                <p className="mt-2.5 text-[9px] uppercase tracking-[0.16em] text-[#9A8D80]">
                  Lokasi
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {event.location}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/auth/login" className={cn(primaryButton, focusRing)}>
                Beli Tiket
                <FiArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className={cn(secondaryButton, focusRing)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LandingEvents = () => {
  const [selectedEvent, setSelectedEvent] = useState<LandingEvent | null>(null);
  const closeModal = useCallback(() => setSelectedEvent(null), []);

  return (
    <section
      id="event"
      className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute left-[-14%] top-24 h-[420px] w-[420px] rounded-full bg-[#FFE8D6] opacity-60 blur-[100px]"
      />

      <div className="relative mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[720px]">
            <Eyebrow>Event di TixLy</Eyebrow>
            <h2 className="mt-5 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-ink sm:text-[2.6rem] lg:text-[2.9rem]">
              Dari konser sampai pasar kreatif, pilih{" "}
              <span className="font-serif font-normal italic text-brand">
                keseruanmu.
              </span>
            </h2>
            <p className="mt-4 max-w-[560px] text-[15px] leading-[1.8] text-[#6F6256]">
              Jelajahi festival, pertunjukan, dan acara komunitas pilihan. Cek
              jadwalnya, lalu amankan tiketmu sebelum kehabisan.
            </p>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-[#E7D9C9] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7E6F60] md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Pilihan minggu ini
          </span>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_EVENTS.map((event) => (
            <TiltCard key={event.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-[#E9DDCF] bg-[#FFFCF8] shadow-[0_6px_24px_-18px_rgba(70,45,20,0.35)] transition duration-500 hover:shadow-[0_28px_55px_-30px_rgba(70,45,20,0.45)]">
                <div className="relative h-[230px] overflow-hidden">
                  <div className="h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <EventArtwork theme={event.theme} />
                  </div>
                  <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur">
                    {event.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A8D80]">
                    <span className="h-1 w-1 rounded-full bg-brand" />
                    Oleh {event.organizer}
                  </p>
                  <h3 className="mt-2 min-h-[48px] text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink">
                    {event.title}
                  </h3>

                  <div className="mt-3 space-y-2 text-[11px] text-[#7E6F60]">
                    <p className="flex items-center gap-2">
                      <FiCalendar
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-brand"
                      />
                      {event.date}
                    </p>
                    <p className="flex items-center gap-2">
                      <FiMapPin
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-brand"
                      />
                      {event.location}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedEvent(event)}
                    className={cn(
                      "group/button mt-5 flex w-full items-center justify-between border-t border-[#EDE2D5] pt-4 text-left text-xs font-semibold text-ink transition-colors hover:text-brand",
                      focusRing,
                    )}
                  >
                    Lihat Detail
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-[#E7D9C9] text-ink transition duration-300 group-hover/button:border-brand group-hover/button:bg-brand group-hover/button:text-white">
                      <FiArrowUpRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                    </span>
                  </button>
                </div>
              </article>
            </TiltCard>
          ))}
        </div>
      </div>

      {selectedEvent && (
        <EventModal event={selectedEvent} onClose={closeModal} />
      )}
    </section>
  );
};

export default LandingEvents;
