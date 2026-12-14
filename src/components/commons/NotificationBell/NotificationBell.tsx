import { Popover, PopoverContent, PopoverTrigger } from "@nextui-org/react";
import Link from "next/link";
import { useState } from "react";
import { FiBell } from "react-icons/fi";
import NotificationItem from "@/components/commons/NotificationItem";
import Skeleton from "@/components/ui/Skeleton";
import { useMarkRead, useNotificationList, useUnreadCount } from "@/hooks/useNotifications";

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false);
    const unread = useUnreadCount().data ?? 0;
    const list = useNotificationList(1, 5, isOpen);
    const { markAll } = useMarkRead();
    const items = list.data?.data ?? [];

    return (
        <Popover placement="bottom-end" isOpen={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger>
                <button
                    type="button"
                    aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
                    className="relative grid h-10 w-10 place-items-center rounded-xl text-xl text-ink hover:bg-sand"
                >
                    <FiBell aria-hidden="true" />
                    {unread > 0 && (
                        <span aria-hidden="true" className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-cream bg-danger px-1 text-[10px] font-bold text-white">
                            {unread > 99 ? "99+" : unread}
                        </span>
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-[min(360px,calc(100vw-2rem))] p-2">
                <div className="flex w-full items-center justify-between px-2 py-1">
                    <p className="font-display font-bold">Notifikasi</p>
                    {unread > 0 && (
                        <button type="button" onClick={() => markAll.mutate()} disabled={markAll.isPending} className="text-xs font-semibold text-brand hover:underline disabled:opacity-50">
                            Tandai semua dibaca
                        </button>
                    )}
                </div>
                <div className="max-h-[360px] w-full overflow-y-auto">
                    {list.isPending ? (
                        <div className="space-y-2 p-2">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
                    ) : list.isError ? (
                        <p className="p-4 text-center text-sm text-danger">Notifikasi gagal dimuat.</p>
                    ) : items.length === 0 ? (
                        <p className="p-4 text-center text-sm text-[#6F6256]">Belum ada notifikasi.</p>
                    ) : (
                        items.map((n) => <NotificationItem key={n._id} notification={n} onNavigate={() => setIsOpen(false)} />)
                    )}
                </div>
                <Link href="/notifications" onClick={() => setIsOpen(false)} className="mt-1 block w-full rounded-lg p-2 text-center text-sm font-semibold hover:bg-sand">
                    Lihat semua
                </Link>
            </PopoverContent>
        </Popover>
    );
};

export default NotificationBell;
