import { Avatar, Tab, Tabs } from "@nextui-org/react";
import Image from "next/image";
import { useState } from "react";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import { avatarSrc } from "@/components/commons/UserAvatar/UserAvatar";
import PosterImage from "@/components/commons/PosterImage";
import WishlistButton from "@/components/commons/WishlistButton";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { IEventDetail } from "@/types/Event";
import { buyDisabledReason, eventStatusBadge } from "@/utils/event";
import { formatEventDateTime, formatRupiah } from "@/utils/format";
import EventGallery from "./EventGallery";
import ShareButtons from "./ShareButtons";
import TicketSelector from "./TicketSelector";
import useEventDetail from "./useEventDetail";

interface PropTypes {
    initialEvent: IEventDetail;
}

const ARTIST_TYPE: Record<string, string> = { solo: "Solo", band: "Band", group: "Grup" };

const EventDetail = (props: PropTypes) => {
    const { initialEvent } = props;
    const { data } = useEventDetail(initialEvent.slug, initialEvent);
    const event = data ?? initialEvent;
    const [tab, setTab] = useState("description");
    const badge = eventStatusBadge(event.labels);
    const disabledReason = buyDisabledReason(event.labels, event.canBuy);
    const hasGallery = event.gallery.length > 0;

    const openTickets = () => {
        setTab("tickets");
        document.getElementById("event-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border-2 border-ink shadow-hard">
                    <PosterImage src={event.poster} alt={`Poster ${event.title}`} sizes="(min-width: 1024px) 66vw, 100vw" priority />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                    {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
                    {event.genres.map((genre) => (
                        <Badge key={genre._id} tone="neutral">{genre.name}</Badge>
                    ))}
                </div>
                <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{event.title}</h1>

                <div className="mt-4 space-y-2 text-sm text-[#5C5045]">
                    <p className="flex items-start gap-2">
                        <FiCalendar aria-hidden="true" className="mt-0.5 shrink-0 text-brand" />
                        <span>
                            {formatEventDateTime(event.startAt, event.timezone)}
                            {event.endAt && <> – {formatEventDateTime(event.endAt, event.timezone)}</>}
                        </span>
                    </p>
                    <p className="flex items-start gap-2">
                        <FiMapPin aria-hidden="true" className="mt-0.5 shrink-0 text-brand" />
                        <span>
                            <span className="font-semibold text-ink">{event.venueName}</span>
                            {event.cityId ? `, ${event.cityId.name}` : ""}
                            {event.address && <span className="block text-[#6F6256]">{event.address}</span>}
                        </span>
                    </p>
                </div>

                <div className="mt-4 flex items-center gap-3 text-sm">
                    {event.organizerLogo && (
                        <span className="relative h-10 w-10 overflow-hidden rounded-xl border-2 border-ink bg-white">
                            <Image src={event.organizerLogo} alt="" fill sizes="40px" className="object-contain" unoptimized={!event.organizerLogo.startsWith("https://res.cloudinary.com/")} />
                        </span>
                    )}
                    <span className="text-[#6F6256]">
                        Diselenggarakan oleh <span className="font-semibold text-ink">{event.organizerName}</span>
                    </span>
                </div>

                {event.artists.length > 0 && (
                    <section aria-labelledby="lineup-title" className="mt-8">
                        <h2 id="lineup-title" className="font-display text-xl font-bold">Line-up</h2>
                        <ul className="mt-3 flex flex-wrap gap-3">
                            {event.artists.map((artist) => (
                                <li key={artist._id} className="flex items-center gap-3 rounded-2xl border-2 border-ink/15 bg-white py-2 pl-2 pr-4">
                                    <Avatar src={avatarSrc(artist.photo ?? undefined)} name={artist.name.charAt(0)} showFallback classNames={{ base: "border-2 border-ink bg-brand-soft", name: "font-bold text-ink" }} />
                                    <span>
                                        <span className="block font-semibold">{artist.name}</span>
                                        <span className="text-xs text-[#6F6256]">{ARTIST_TYPE[artist.type] ?? artist.type}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <div id="event-tabs" className="mt-8 scroll-mt-24">
                    <Tabs
                        aria-label="Informasi acara"
                        selectedKey={tab}
                        onSelectionChange={(key) => setTab(String(key))}
                        variant="underlined"
                        classNames={{ tabList: "gap-4 border-b border-ink/10 w-full overflow-x-auto", cursor: "bg-brand", tabContent: "font-semibold group-data-[selected=true]:text-ink" }}
                    >
                        <Tab key="description" title="Deskripsi">
                            <p className="whitespace-pre-line leading-relaxed text-[#3F362F]">{event.description || "Belum ada deskripsi."}</p>
                        </Tab>
                        {hasGallery && (
                            <Tab key="gallery" title="Galeri">
                                <EventGallery images={event.gallery} title={event.title} />
                            </Tab>
                        )}
                        <Tab key="tickets" title="Tiket">
                            <TicketSelector event={event} disabledReason={disabledReason} />
                        </Tab>
                        <Tab key="terms" title="Syarat & Ketentuan">
                            <p className="whitespace-pre-line leading-relaxed text-[#3F362F]">{event.terms || "Tidak ada syarat khusus."}</p>
                        </Tab>
                    </Tabs>
                </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
                <Card className="p-5">
                    <p className="text-sm text-[#6F6256]">Harga mulai dari</p>
                    <p className="font-display text-3xl font-extrabold">
                        {event.minPrice === null ? "-" : event.minPrice === 0 ? "Gratis" : formatRupiah(event.minPrice)}
                    </p>
                    <Button className="mt-4 w-full" size="lg" onPress={openTickets} isDisabled={Boolean(disabledReason)}>
                        Beli Tiket
                    </Button>
                    {disabledReason && <p className="mt-2 text-sm font-semibold text-[#6F6256]">{disabledReason}</p>}
                    <div className="mt-4 flex items-center gap-2 border-t border-dashed border-ink/20 pt-4">
                        <WishlistButton eventId={event._id} eventTitle={event.title} isWishlisted={event.isWishlisted} />
                        <ShareButtons title={event.title} />
                    </div>
                </Card>
            </aside>
        </div>
    );
};

export default EventDetail;
