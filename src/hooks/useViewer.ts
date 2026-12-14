import { useSession } from "next-auth/react";
import { SessionExtended, UserExtended } from "@/types/Auth";

// User yang sedang melihat halaman. viewerKey dipakai di query key agar cache data per user tidak tercampur.
const useViewer = () => {
    const { data, status } = useSession();
    const session = data as SessionExtended | null;
    const user = status === "authenticated" && !session?.expired ? (session?.user as UserExtended | undefined) : undefined;
    return {
        user,
        isReady: status !== "loading",
        isMember: Boolean(user && user.role !== "admin"),
        isAdmin: user?.role === "admin",
        viewerKey: user?._id ?? "guest",
    };
};

export default useViewer;
