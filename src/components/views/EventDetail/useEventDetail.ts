import { useQuery } from "@tanstack/react-query";
import { eventKeys } from "@/hooks/useEventQueries";
import useViewer from "@/hooks/useViewer";
import eventServices from "@/services/event.service";
import { IEventDetail } from "@/types/Event";

// Data publik datang dari getServerSideProps (tanpa token, untuk meta OG). Di browser data diambil ulang
// dengan token supaya isWishlisted ikut, dengan cache terpisah per user.
const useEventDetail = (slug: string, initial: IEventDetail) => {
    const { viewerKey, isReady } = useViewer();
    return useQuery({
        queryKey: eventKeys.detail(viewerKey, slug),
        queryFn: async () => (await eventServices.detail(slug)).data.data,
        enabled: isReady,
        placeholderData: initial,
        // Tamu: data SSR sudah sama persis; member: ambil ulang untuk isWishlisted.
        initialData: viewerKey === "guest" ? initial : undefined,
        staleTime: 30_000,
    });
};

export default useEventDetail;
