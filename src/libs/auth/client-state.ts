import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import queryClient from "@/libs/react-query/client";
import { clearAccessToken } from "@/libs/auth/session-token";
import { safeCallbackUrl } from "@/utils/redirect";

// Data per user (wishlist, order, poin) tidak boleh terbawa ke akun berikutnya.
export const resetClientState = () => {
    queryClient.clear();
    clearAccessToken();
};

export const logout = async () => {
    resetClientState();
    await signOut({ callbackUrl: "/auth/login" });
};

let handlingExpiry = false;

// Dipanggil oleh 401 global. Banyak request paralel yang gagal hanya memicu satu kali.
export const handleSessionExpired = async () => {
    if (handlingExpiry || typeof window === "undefined") return;
    handlingExpiry = true;

    resetClientState();
    toast.error("Sesi berakhir, silakan login lagi.", { id: "session-expired" });

    const here = window.location.pathname + window.location.search;
    const target = `/auth/login?callbackUrl=${encodeURIComponent(safeCallbackUrl(here))}`;
    try {
        await signOut({ redirect: false });
    } finally {
        // Reload penuh: state lama hilang dan flag di atas kembali false di halaman login.
        window.location.replace(target);
    }
};
