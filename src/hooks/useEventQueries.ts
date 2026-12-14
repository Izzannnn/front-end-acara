import { useQuery } from "@tanstack/react-query";
import eventServices from "@/services/event.service";
import { IEventQuery } from "@/types/Event";
import useViewer from "./useViewer";

const MASTER_STALE_MS = 10 * 60_000;

export const eventKeys = {
    all: ["events"] as const,
    list: (viewer: string, params: IEventQuery) => ["events", viewer, "list", params] as const,
    featured: (viewer: string) => ["events", viewer, "featured"] as const,
    detail: (viewer: string, slug: string) => ["events", viewer, "detail", slug] as const,
};

export const useFeaturedEvents = () => {
    const { viewerKey, isReady } = useViewer();
    return useQuery({
        queryKey: eventKeys.featured(viewerKey),
        queryFn: async () => (await eventServices.featured()).data.data,
        // Tunggu sesi terbaca supaya isWishlisted ikut dan tidak ada request ganda tamu lalu member.
        enabled: isReady,
    });
};

export const useEventList = (params: IEventQuery, enabled = true) => {
    const { viewerKey, isReady } = useViewer();
    return useQuery({
        queryKey: eventKeys.list(viewerKey, params),
        queryFn: async () => (await eventServices.list(params)).data,
        enabled: isReady && enabled,
        placeholderData: (previous) => previous,
    });
};

export const useGenres = () =>
    useQuery({ queryKey: ["genres"], queryFn: async () => (await eventServices.genres()).data.data, staleTime: MASTER_STALE_MS });

export const useCities = () =>
    useQuery({ queryKey: ["cities"], queryFn: async () => (await eventServices.cities()).data.data, staleTime: MASTER_STALE_MS });
