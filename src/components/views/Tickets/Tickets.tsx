import { useQuery } from "@tanstack/react-query";
import { Pagination, Tab, Tabs } from "@nextui-org/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import useCountdown from "@/hooks/useCountdown";
import useViewer from "@/hooks/useViewer";
import orderServices from "@/services/order.service";
import { IOrder } from "@/types/Order";
import { getErrorMessage } from "@/utils/error";
import { formatEventDateTime, formatRupiah } from "@/utils/format";
import { formatCountdown } from "@/utils/order";

const LIMIT = 10;
type TTab = "active" | "past";

const PendingInfo = ({ order }: { order: IOrder }) => {
    const seconds = useCountdown(order.expiredAt);
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
                {seconds > 0
                    ? <>Bayar dalam <span className="font-bold tabular-nums text-brand">{formatCountdown(seconds)}</span></>
                    : "Waktu pembayaran habis"}
            </p>
            {seconds > 0 && <Button as={Link} href={`/payment-status/${order.orderCode}?pay=1`} size="sm">Bayar Sekarang</Button>}
        </div>
    );
};

const OrderCard = ({ order, tab }: { order: IOrder; tab: TTab }) => {
    const event = order.eventId;
    const cancelled = event.status === "cancelled";
    const qty = order.items.reduce((sum, item) => sum + item.qty, 0);
    const href = order.status === "pending" ? `/payment-status/${order.orderCode}` : `/tickets/${order.orderCode}`;
    return (
        <Card className="flex flex-col gap-4 p-4 sm:flex-row">
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border-2 border-ink sm:w-40">
                <PosterImage src={event.poster} alt={`Poster ${event.title}`} sizes="(min-width: 640px) 160px, 100vw" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                    {order.status === "pending" && <Badge tone="warning">Menunggu pembayaran</Badge>}
                    {order.status === "paid" && !cancelled && <Badge tone={tab === "past" ? "neutral" : "brand"}>{tab === "past" ? "Selesai" : "Lunas"}</Badge>}
                    {cancelled && <Badge tone="danger">Acara dibatalkan</Badge>}
                </div>
                <Link href={href} className="line-clamp-2 font-display text-lg font-bold hover:text-brand">{event.title}</Link>
                <p className="flex items-center gap-2 text-sm text-[#6F6256]"><FiCalendar aria-hidden="true" className="shrink-0 text-brand" />{formatEventDateTime(event.startAt, event.timezone)}</p>
                {event.cityId && <p className="flex items-center gap-2 text-sm text-[#6F6256]"><FiMapPin aria-hidden="true" className="shrink-0 text-brand" />{event.cityId.name}</p>}
                <p className="text-sm">{qty} tiket · <span className="font-semibold">{formatRupiah(order.total)}</span> · <span className="text-[#8A7D70]">{order.orderCode}</span></p>
                <div className="mt-auto pt-1">
                    {order.status === "pending"
                        ? <PendingInfo order={order} />
                        : <Button as={Link} href={href} size="sm" variant="secondary">{cancelled ? "Lihat detail" : "Lihat tiket & QR"}</Button>}
                </div>
            </div>
        </Card>
    );
};

const Tickets = () => {
    const router = useRouter();
    const { viewerKey, isReady } = useViewer();
    const tab: TTab = router.query.tab === "past" ? "past" : "active";
    const page = Math.max(1, Number(router.query.page) || 1);
    const setQuery = (next: { tab?: TTab; page?: number }) => {
        const query = { tab: next.tab ?? tab, page: next.page ?? 1 };
        void router.replace({ pathname: router.pathname, query: { ...(query.tab === "past" && { tab: "past" }), ...(query.page > 1 && { page: query.page }) } }, undefined, { shallow: true });
    };

    const orders = useQuery({
        queryKey: ["orders", viewerKey, "list", tab, page],
        queryFn: async () => (await orderServices.list({ tab, page, limit: LIMIT })).data,
        enabled: isReady && router.isReady,
        placeholderData: (prev) => prev,
    });
    const items = orders.data?.data ?? [];
    const totalPages = orders.data?.pagination.totalPages ?? 1;

    return (
        <div className="mx-auto max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">Tiket Saya</h1>
            <Tabs
                aria-label="Jenis tiket"
                selectedKey={tab}
                onSelectionChange={(key) => setQuery({ tab: key as TTab })}
                className="mt-4"
                classNames={{ cursor: "bg-brand", tabContent: "font-semibold group-data-[selected=true]:text-ink" }}
            >
                <Tab key="active" title="Aktif" />
                <Tab key="past" title="Lalu" />
            </Tabs>

            <div className="mt-4 space-y-4">
                {orders.isPending ? (
                    Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44" />)
                ) : orders.isError ? (
                    <ErrorState message={getErrorMessage(orders.error, "Gagal memuat tiket.")} onRetry={() => void orders.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState
                        title={tab === "active" ? "Belum ada tiket aktif" : "Belum ada riwayat tiket"}
                        description={tab === "active" ? "Tiket yang kamu beli akan muncul di sini." : "Tiket dari acara yang sudah selesai atau dibatalkan muncul di sini."}
                        action={<Button as={Link} href="/home">Cari Event</Button>}
                    />
                ) : (
                    items.map((order) => <OrderCard key={order._id} order={order} tab={tab} />)
                )}
            </div>

            {totalPages > 1 && (
                <div className="mt-6 flex justify-center">
                    <Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={(p) => setQuery({ page: p })} showControls classNames={{ cursor: "border-2 border-ink bg-brand font-bold text-ink" }} />
                </div>
            )}
        </div>
    );
};

export default Tickets;
