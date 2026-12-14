import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { IPagination } from "@/types/Event";
import { INotification } from "@/types/Member";

const notificationServices = {
    list: (page: number, limit: number) =>
        instance.get<{ data: INotification[]; pagination: IPagination }>(endpoint.NOTIFICATIONS, { params: { page, limit } }),
    unreadCount: () => instance.get<{ data: { count: number } }>(`${endpoint.NOTIFICATIONS}/unread-count`),
    markRead: (id: string) => instance.patch(`${endpoint.NOTIFICATIONS}/${id}/read`),
    markAllRead: () => instance.patch(`${endpoint.NOTIFICATIONS}/read-all`),
}

export default notificationServices
