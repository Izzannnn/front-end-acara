import { Pagination } from "@nextui-org/react";
import Link from "next/link";
import { useState } from "react";
import { FiBell } from "react-icons/fi";
import NotificationItem from "@/components/commons/NotificationItem";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import { useMarkRead, useNotificationList, useUnreadCount } from "@/hooks/useNotifications";
import { getErrorMessage } from "@/utils/error";

const LIMIT = 15;

const Notifications = () => {
    const [page, setPage] = useState(1);
    const list = useNotificationList(page, LIMIT);
    const unread = useUnreadCount().data ?? 0;
    const { markAll } = useMarkRead();
    const items = list.data?.data ?? [];
    const totalPages = list.data?.pagination.totalPages ?? 1;

    return (
        <div className="mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-3xl font-extrabold tracking-tight">Notifikasi</h1>
                {unread > 0 && (
                    <Button variant="secondary" size="sm" onPress={() => markAll.mutate()} isLoading={markAll.isPending}>Tandai semua dibaca</Button>
                )}
            </div>
            <Card className="mt-4 p-2">
                {list.isPending ? (
                    <div className="space-y-2 p-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
                ) : list.isError ? (
                    <ErrorState message={getErrorMessage(list.error, "Gagal memuat notifikasi.")} onRetry={() => void list.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState icon={<FiBell />} title="Belum ada notifikasi" description="Info pesanan, pembayaran, dan acara favoritmu muncul di sini." action={<Button as={Link} href="/home" variant="secondary">Cari Event</Button>} />
                ) : (
                    <div className="divide-y divide-ink/10">{items.map((n) => <NotificationItem key={n._id} notification={n} />)}</div>
                )}
            </Card>
            {totalPages > 1 && (
                <div className="mt-6 flex justify-center">
                    <Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls classNames={{ cursor: "border-2 border-ink bg-brand font-bold text-ink" }} />
                </div>
            )}
        </div>
    );
};

export default Notifications;
