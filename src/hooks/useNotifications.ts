import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import notificationServices from "@/services/notification.service";
import useViewer from "./useViewer";

export const notificationKeys = {
    all: (viewer: string) => ["notifications", viewer] as const,
    unread: (viewer: string) => ["notifications", viewer, "unread"] as const,
    list: (viewer: string, page: number, limit: number) => ["notifications", viewer, "list", page, limit] as const,
};

// Polling ringan 30 detik; berhenti saat tab tidak aktif dan dicek ulang saat tab kembali aktif.
export const useUnreadCount = () => {
    const { viewerKey, isMember } = useViewer();
    return useQuery({
        queryKey: notificationKeys.unread(viewerKey),
        queryFn: async () => (await notificationServices.unreadCount()).data.data.count,
        enabled: isMember,
        refetchInterval: 30_000,
        refetchIntervalInBackground: false,
        refetchOnWindowFocus: true,
    });
};

export const useNotificationList = (page: number, limit: number, enabled = true) => {
    const { viewerKey, isMember } = useViewer();
    return useQuery({
        queryKey: notificationKeys.list(viewerKey, page, limit),
        queryFn: async () => (await notificationServices.list(page, limit)).data,
        enabled: isMember && enabled,
        placeholderData: (prev) => prev,
    });
};

export const useMarkRead = () => {
    const { viewerKey } = useViewer();
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries({ queryKey: notificationKeys.all(viewerKey) });
    return {
        markOne: useMutation({ mutationFn: (id: string) => notificationServices.markRead(id), onSettled: refresh }),
        markAll: useMutation({ mutationFn: () => notificationServices.markAllRead(), onSettled: refresh }),
    };
};
