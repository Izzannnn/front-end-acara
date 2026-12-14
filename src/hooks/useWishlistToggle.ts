import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import wishlistServices from "@/services/wishlist.service";
import { getErrorMessage } from "@/utils/error";
import { eventKeys } from "./useEventQueries";
import useViewer from "./useViewer";

// ❤️ optimistic: tampilan langsung berubah, dikembalikan bila request gagal,
// lalu semua query acara di-refresh supaya Home, Detail, dan Wishlist konsisten.
const useWishlistToggle = (eventId: string, initial: boolean | undefined, onChange?: (liked: boolean) => void) => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, isMember } = useViewer();
    const [liked, setLiked] = useState(Boolean(initial));

    useEffect(() => setLiked(Boolean(initial)), [initial]);

    const mutation = useMutation({
        mutationFn: (next: boolean) => (next ? wishlistServices.add(eventId) : wishlistServices.remove(eventId)),
        onMutate: (next) => {
            setLiked(next);
            onChange?.(next);
        },
        onError: (error, next) => {
            setLiked(!next);
            onChange?.(!next);
            toast.error(getErrorMessage(error, "Gagal memperbarui wishlist."));
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
    });

    const toggle = () => {
        if (!user) {
            void router.push(`/auth/login?callbackUrl=${encodeURIComponent(router.asPath)}`);
            return;
        }
        if (mutation.isPending) return;
        mutation.mutate(!liked);
    };

    // Admin tidak punya wishlist (backend 403), jadi tombol disembunyikan.
    return { liked, toggle, isPending: mutation.isPending, isVisible: !user || isMember };
};

export default useWishlistToggle;
