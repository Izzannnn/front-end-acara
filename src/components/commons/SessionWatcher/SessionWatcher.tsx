import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { handleSessionExpired, resetClientState } from "@/libs/auth/client-state";
import { SessionExtended, UserExtended } from "@/types/Auth";

// Membersihkan cache saat user berganti (login, logout, atau logout di tab lain)
// dan mengakhiri sesi bila token backend sudah kedaluwarsa.
const SessionWatcher = () => {
    const { data, status } = useSession();
    const session = data as SessionExtended | null;
    const userId = (session?.user as UserExtended | undefined)?._id ?? null;
    const previous = useRef<string | null | undefined>(undefined);

    useEffect(() => {
        if (status === "loading") return;
        if (previous.current !== undefined && previous.current !== userId) resetClientState();
        previous.current = userId;
    }, [status, userId]);

    useEffect(() => {
        if (session?.expired) void handleSessionExpired();
    }, [session?.expired]);

    return null;
};

export default SessionWatcher;
