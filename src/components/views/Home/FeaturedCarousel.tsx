import Link from "next/link";
import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import Skeleton from "@/components/ui/Skeleton";
import { useFeaturedEvents } from "@/hooks/useEventQueries";
import { formatEventDateTime } from "@/utils/format";

// Carousel acara unggulan: scroll-snap bawaan browser + tombol geser.
const FeaturedCarousel = () => {
    const { data, isLoading, isError } = useFeaturedEvents();
    const track = useRef<HTMLDivElement>(null);

    // Unggulan bersifat pelengkap: bila gagal atau kosong, bagian ini disembunyikan.
    if (isError || (!isLoading && !data?.length)) return null;

    const slide = (direction: 1 | -1) =>
        track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.85, behavior: "smooth" });

    return (
        <section aria-labelledby="featured-title" className="mb-10">
            <div className="mb-4 flex items-end justify-between gap-4">
                <h2 id="featured-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Acara <span className="text-brand">unggulan</span>
                </h2>
                <div className="hidden gap-2 sm:flex">
                    <button type="button" onClick={() => slide(-1)} aria-label="Sebelumnya" className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white shadow-hard-sm hover:bg-brand-soft">
                        <FiChevronLeft aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => slide(1)} aria-label="Berikutnya" className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white shadow-hard-sm hover:bg-brand-soft">
                        <FiChevronRight aria-hidden="true" />
                    </button>
                </div>
            </div>
            <div ref={track} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-6 sm:px-6">
                {isLoading
                    ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="aspect-[16/9] w-[85%] shrink-0 sm:w-[48%] lg:w-[38%]" />)
                    : data?.map((event, i) => (
                          <Link
                              key={event._id}
                              href={`/event/${event.slug}`}
                              className="group relative aspect-[16/9] w-[85%] shrink-0 snap-start overflow-hidden rounded-2xl border-2 border-ink shadow-hard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-[48%] lg:w-[38%]"
                          >
                              <PosterImage src={event.poster} alt={`Poster ${event.title}`} sizes="(min-width: 1024px) 38vw, (min-width: 640px) 48vw, 85vw" priority={i === 0} />
                              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                                  <p className="line-clamp-1 font-display text-xl font-bold">{event.title}</p>
                                  <p className="text-xs text-cream/80">
                                      {formatEventDateTime(event.startAt, event.timezone)}
                                      {event.cityId ? ` · ${event.cityId.name}` : ""}
                                  </p>
                              </div>
                          </Link>
                      ))}
            </div>
        </section>
    );
};

export default FeaturedCarousel;
