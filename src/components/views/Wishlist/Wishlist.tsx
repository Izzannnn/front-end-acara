import { Pagination } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiHeart } from "react-icons/fi";
import EventCard, { EventCardSkeleton } from "@/components/commons/EventCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import useViewer from "@/hooks/useViewer";
import wishlistServices from "@/services/wishlist.service";
import { getErrorMessage } from "@/utils/error";

const LIMIT = 12;

const Wishlist = () => {
    const { viewerKey, isReady } = useViewer();
    const [page, setPage] = useState(1);
    // Di bawah ["events", ...] supaya ❤️ di Home/Detail ikut me-refresh daftar ini.
    const wishlist = useQuery({
        queryKey: ["events", viewerKey, "wishlist", page],
        queryFn: async () => (await wishlistServices.list(page, LIMIT)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    // Unlike langsung disembunyikan; muncul lagi bila request gagal.
    const [hidden, setHidden] = useState<Set<string>>(new Set());
    const setHiddenFor = (id: string, liked: boolean) =>
        setHidden((prev) => {
            const next = new Set(prev);
            if (liked) next.delete(id);
            else next.add(id);
            return next;
        });

    const items = (wishlist.data?.data ?? []).filter((event) => !hidden.has(event._id));
    const totalPages = wishlist.data?.pagination.totalPages ?? 1;

    // Halaman jadi kosong setelah unlike: mundur satu halaman.
    useEffect(() => {
        if (page > 1 && wishlist.data && !wishlist.isPlaceholderData && wishlist.data.data.length === 0) setPage((p) => p - 1);
    }, [page, wishlist.data, wishlist.isPlaceholderData]);

    return (
        <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight">Wishlist</h1>
            <div className="mt-6">
                {wishlist.isPending ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <EventCardSkeleton key={i} />)}</div>
                ) : wishlist.isError ? (
                    <ErrorState message={getErrorMessage(wishlist.error, "Gagal memuat wishlist.")} onRetry={() => void wishlist.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState icon={<FiHeart />} title="Wishlist masih kosong" description="Tekan ❤️ di acara yang kamu suka supaya mudah ditemukan lagi." action={<Button as={Link} href="/home">Cari Event</Button>} />
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        <AnimatePresence initial={false}>
                            {items.map((event) => (
                                <motion.div key={event._id} layout exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
                                    <EventCard event={{ ...event, isWishlisted: true }} onWishlistChange={(liked) => setHiddenFor(event._id, liked)} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
            {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                    <Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls classNames={{ cursor: "border-2 border-ink bg-brand font-bold text-ink" }} />
                </div>
            )}
        </div>
    );
};

export default Wishlist;
