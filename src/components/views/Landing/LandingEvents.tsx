import Link from "next/link";
import { FiArrowUpRight, FiCalendar, FiMapPin } from "react-icons/fi";

import PosterImage from "@/components/commons/PosterImage";
import Skeleton from "@/components/ui/Skeleton";
import { useFeaturedEvents } from "@/hooks/useEventQueries";
import { cn } from "@/utils/cn";
import { formatEventDateTime } from "@/utils/format";

import { Eyebrow, focusRing, primaryButton } from "./LandingUI";
import { TiltCard } from "./LandingFx";

// Strip acara unggulan dari GET /events/featured (maks 6 di landing).
const LandingEvents = () => {
  const { data, isLoading, isError } = useFeaturedEvents();
  const events = (data ?? []).slice(0, 6);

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
            <Eyebrow>Acara unggulan</Eyebrow>
            <h2 className="mt-5 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-ink sm:text-[2.6rem] lg:text-[2.9rem]">
              Konser dan festival pilihan, amankan{" "}
              <span className="font-serif font-normal italic text-brand">
                tiketmu.
              </span>
            </h2>
            <p className="mt-4 max-w-[560px] text-[15px] leading-[1.8] text-[#6F6256]">
              Cek jadwalnya, lalu pesan tiket sebelum kehabisan.
            </p>
          </div>

          <Link href="/home" className={cn(primaryButton, focusRing, "self-start md:self-auto")}>
            Lihat semua event
            <FiArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-[380px] rounded-[26px]" />
            ))}

          {!isLoading && (isError || events.length === 0) && (
            <p className="col-span-full rounded-[26px] border border-dashed border-[#E2D2C0] p-10 text-center text-sm text-[#7E6F60]">
              {isError
                ? "Acara unggulan belum bisa dimuat. "
                : "Belum ada acara unggulan saat ini. "}
              <Link href="/home" className="font-semibold text-brand underline">
                Lihat semua event
              </Link>
            </p>
          )}

          {events.map((event, i) => (
            <TiltCard key={event._id}>
              <Link
                href={`/event/${event.slug}`}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-[26px] border border-[#E9DDCF] bg-[#FFFCF8] shadow-[0_6px_24px_-18px_rgba(70,45,20,0.35)] transition duration-500 hover:shadow-[0_28px_55px_-30px_rgba(70,45,20,0.45)]",
                  focusRing,
                )}
              >
                <div className="relative h-[230px] overflow-hidden bg-ink">
                  <div className="relative h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                    <PosterImage
                      src={event.poster}
                      alt={`Poster ${event.title}`}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      priority={i === 0}
                    />
                  </div>
                  {event.genres[0] && (
                    <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur">
                      {event.genres[0].name}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A8D80]">
                    <span className="h-1 w-1 rounded-full bg-brand" />
                    Oleh {event.organizerName}
                  </p>
                  <h3 className="mt-2 min-h-[48px] text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink">
                    {event.title}
                  </h3>

                  <div className="mt-3 space-y-2 text-[11px] text-[#7E6F60]">
                    <p className="flex items-center gap-2">
                      <FiCalendar aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand" />
                      {formatEventDateTime(event.startAt, event.timezone)}
                    </p>
                    <p className="flex items-center gap-2">
                      <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand" />
                      {event.venueName}
                      {event.cityId ? `, ${event.cityId.name}` : ""}
                    </p>
                  </div>

                  <span className="mt-5 flex w-full items-center justify-between border-t border-[#EDE2D5] pt-4 text-xs font-semibold text-ink transition-colors group-hover:text-brand">
                    Lihat Detail
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-[#E7D9C9] text-ink transition duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                      <FiArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </div>
              </Link>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LandingEvents;
