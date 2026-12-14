import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";
import { eventKeys } from "@/hooks/useEventQueries";
import useViewer from "@/hooks/useViewer";
import { openSnap } from "@/libs/midtrans/snap";
import orderServices from "@/services/order.service";
import { getErrorMessage } from "@/utils/error";

const POLL_INTERVAL_MS = 2000;
const POLL_MAX_MS = 30_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const usePaymentStatus = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { viewerKey, isReady } = useViewer();
    const orderCode = typeof router.query.orderCode === "string" ? router.query.orderCode : "";
    const detailKey = ["orders", viewerKey, "detail", orderCode];

    const order = useQuery({
        queryKey: detailKey,
        queryFn: async () => (await orderServices.detail(orderCode)).data.data,
        enabled: isReady && Boolean(orderCode),
    });

    const [isChecking, setIsChecking] = useState(false);
    const [payError, setPayError] = useState("");

    const refreshAll = useCallback(async () => {
        await queryClient.invalidateQueries({ queryKey: detailKey });
        void queryClient.invalidateQueries({ queryKey: eventKeys.all });
        void queryClient.invalidateQueries({ queryKey: ["points"] });
        void queryClient.invalidateQueries({ queryKey: ["me"] });
        void queryClient.invalidateQueries({ queryKey: ["orders"] });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryClient, orderCode, viewerKey]);

    // GET /status meminta backend mengecek Midtrans bila webhook belum datang. Diulang sebentar dengan batas.
    const checkStatus = useCallback(async (poll: boolean) => {
        setIsChecking(true);
        const deadline = Date.now() + (poll ? POLL_MAX_MS : 0);
        try {
            for (;;) {
                const { data } = await orderServices.status(orderCode);
                if (data.data.status !== "pending" || Date.now() >= deadline) break;
                await sleep(POLL_INTERVAL_MS);
            }
        } catch {
            // Gagal cek (jaringan): tampilkan data terakhir, user bisa cek ulang.
        } finally {
            setIsChecking(false);
            await refreshAll();
        }
    }, [orderCode, refreshAll]);

    const pay = useMutation({
        mutationFn: async () => {
            setPayError("");
            const { data } = await orderServices.pay(orderCode);
            const token = data.data.midtrans?.token;
            if (!token) throw new Error("Token pembayaran tidak tersedia.");
            // Hasil callback Snap diabaikan; status selalu dicek ke server.
            await openSnap(token);
        },
        onSettled: (_data, error) => {
            if (error) setPayError(getErrorMessage(error, "Gagal membuka pembayaran."));
            void checkStatus(!error);
        },
    });

    // Datang dari checkout (?pay=1): buka Snap sekali, lalu hapus penanda dari URL agar refresh tidak membuka ulang.
    const autoPayDone = useRef(false);
    const status = order.data?.status;
    useEffect(() => {
        if (!router.isReady || autoPayDone.current || !status) return;
        autoPayDone.current = true;
        const wantsPay = router.query.pay === "1";
        if (wantsPay) void router.replace(`/payment-status/${orderCode}`, undefined, { shallow: true });
        if (status !== "pending") return;
        if (wantsPay) pay.mutate();
        // Dibuka ulang (refresh/link): tanya status sekali, siapa tahu webhook belum masuk.
        else void checkStatus(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router.isReady, status]);

    return {
        orderCode,
        order,
        isChecking,
        isPaying: pay.isPending,
        payError,
        pay: () => {
            if (!pay.isPending) pay.mutate();
        },
        recheck: () => void checkStatus(true),
    };
};

export default usePaymentStatus;
