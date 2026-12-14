import Link from "next/link";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import WishlistButton from "@/components/commons/WishlistButton";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { IEventCard } from "@/types/Event";
import { eventStatusBadge } from "@/utils/event";
import { formatEventDateTime, formatRupiah } from "@/utils/format";

interface PropTypes {
    event: IEventCard;
    priority?: boolean;
    onWishlistChange?: (liked: boolean) => void;
}

export const artistSummary = (event: IEventCard) => {
    const [first, ...rest] = event.artists;
    if (!first) return "";
    return rest.length ? `${first.name} +${rest.length} lainnya` : first.name;
};

const EventCard = (props: PropTypes) => {
    const { event, priority, onWishlistChange } = props;
    const badge = eventStatusBadge(event.labels);

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-hard transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5">
            <div className="relative aspect-[4/3] overflow-hidden border-b-2 border-ink">
                <PosterImage
                    src={event.poster}
                    alt={`Poster ${event.title}`}
                    sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                    priority={priority}
                    className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                {badge && (
                    <Badge tone={badge.tone} className="absolute left-3 top-3">
                        {badge.label}
                    </Badge>
                )}
                <WishlistButton
                    eventId={event._id}
                    eventTitle={event.title}
                    isWishlisted={event.isWishlisted}
                    onChange={onWishlistChange}
                    className="absolute right-3 top-3 z-10"
                />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug">
                    {/* Seluruh kartu bisa diklik lewat link ini (pseudo-element). */}
                    <Link href={`/event/${event.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand">
                        {event.title}
                    </Link>
                </h3>
                {event.artists.length > 0 && <p className="line-clamp-1 text-sm text-[#6F6256]">{artistSummary(event)}</p>}
                <div className="mt-auto space-y-1 pt-2 text-xs text-[#6F6256]">
                    <p className="flex items-center gap-2">
                        <FiCalendar aria-hidden="true" className="shrink-0 text-brand" />
                        {formatEventDateTime(event.startAt, event.timezone)}
                    </p>
                    <p className="flex items-center gap-2">
                        <FiMapPin aria-hidden="true" className="shrink-0 text-brand" />
                        <span className="line-clamp-1">
                            {event.venueName}
                            {event.cityId ? `, ${event.cityId.name}` : ""}
                        </span>
                    </p>
                </div>
                <p className="border-t border-dashed border-ink/20 pt-2 text-sm">
                    {event.minPrice === null ? (
                        <span className="text-[#6F6256]">Harga belum tersedia</span>
                    ) : (
                        <>
                            <span className="text-[#6F6256]">Mulai </span>
                            <span className="font-display font-bold">{event.minPrice === 0 ? "Gratis" : formatRupiah(event.minPrice)}</span>
                        </>
                    )}
                </p>
            </div>
        </article>
    );
};

export const EventCardSkeleton = () => (
    <div className="overflow-hidden rounded-2xl border-2 border-ink/10 bg-white">
        <Skeleton className="aspect-[4/3] rounded-none" />
        <div className="space-y-2 p-4">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
        </div>
    </div>
);

export default EventCard;
