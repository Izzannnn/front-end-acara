import { useQuery } from "@tanstack/react-query";
import authServices from "@/services/auth.service";
import useViewer from "./useViewer";

export const meKey = (viewer: string) => ["me", viewer] as const;

// Profil terbaru (nama, foto, poin). Session login tidak ikut berubah saat profil diedit, jadi UI membaca ini.
const useMe = () => {
    const { user, viewerKey } = useViewer();
    return useQuery({
        queryKey: meKey(viewerKey),
        queryFn: async () => (await authServices.me()).data.data,
        enabled: Boolean(user),
        staleTime: 60_000,
    });
};

export default useMe;
