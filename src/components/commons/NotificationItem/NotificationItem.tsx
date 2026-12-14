import { useRouter } from "next/router";
import { useMarkRead } from "@/hooks/useNotifications";
import { INotification } from "@/types/Member";
import { cn } from "@/utils/cn";
import { formatDateTime } from "@/utils/format";
import { notificationHref } from "@/utils/member";

interface PropTypes {
    notification: INotification;
    onNavigate?: () => void;
}

const NotificationItem = ({ notification: n, onNavigate }: PropTypes) => {
    const router = useRouter();
    const { markOne } = useMarkRead();
    return (
        <button
            type="button"
            onClick={() => {
                if (!n.isRead) markOne.mutate(n._id);
                onNavigate?.();
                void router.push(notificationHref(n));
            }}
            className={cn(
                "flex w-full gap-3 rounded-xl p-3 text-left transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                !n.isRead && "bg-brand-soft/50",
            )}
        >
            <span aria-hidden="true" className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.isRead ? "bg-transparent" : "bg-brand")} />
            <span className="min-w-0">
                <span className={cn("block text-sm", !n.isRead && "font-semibold")}>
                    {n.title}
                    {!n.isRead && <span className="sr-only"> (belum dibaca)</span>}
                </span>
                <span className="mt-0.5 block text-xs text-[#5C5045]">{n.message}</span>
                <span className="mt-1 block text-[11px] text-[#8A7D70]">{formatDateTime(n.createdAt)}</span>
            </span>
        </button>
    );
};

export default NotificationItem;
