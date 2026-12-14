import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import { eventKeys } from "@/hooks/useEventQueries";
import useViewer from "@/hooks/useViewer";
import eventServices from "@/services/event.service";
import orderServices from "@/services/order.service";
import { decodeCheckoutItems, MAX_TICKETS_PER_ORDER } from "@/utils/event";
import { getErrorMessage } from "@/utils/error";
import { maxRedeemablePoints, priceOrder } from "@/utils/order";

const useCheckout = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { viewerKey, isReady } = useViewer();
    const slug = typeof router.query.event === "string" ? router.query.event : "";
    const requested = useMemo(() => decodeCheckoutItems(router.query.items), [router.query.items]);

    const event = useQuery({
        queryKey: eventKeys.detail(viewerKey, slug),
        queryFn: async () => (await eventServices.detail(slug)).data.data,
        enabled: isReady && router.isReady && Boolean(slug),
    });
    const points = useQuery({
        queryKey: ["points", viewerKey, "summary"],
        queryFn: async () => (await orderServices.points()).data.data,
        enabled: isReady,
    });

    // Cocokkan pilihan di URL dengan data terbaru. Pilihan tidak diubah diam-diam: masalah ditampilkan.
    const lines = (event.data?.ticketTypes ?? []).flatMap((type) => {
        const item = requested.find((r) => r.ticketTypeId === type._id);
        return item ? [{ type, qty: item.qty }] : [];
    });
    const totalQty = lines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.type.price * line.qty, 0);

    const problems: string[] = [];
    if (event.data) {
        if (!event.data.canBuy) problems.push("Tiket acara ini sedang tidak bisa dibeli.");
        if (requested.length === 0 || lines.length !== requested.length) problems.push("Ada jenis tiket yang tidak ditemukan. Pilih ulang tiket.");
        if (totalQty > MAX_TICKETS_PER_ORDER) problems.push(`Maksimal ${MAX_TICKETS_PER_ORDER} tiket per transaksi.`);
        for (const { type, qty } of lines) {
            if (!type.onSale) problems.push(`${type.name}: ${type.soldOut ? "sudah habis" : "tidak sedang dijual"}.`);
            else if (qty > type.available) problems.push(`${type.name}: sisa ${type.available} tiket.`);
            else if (type.maxPerOrder !== null && qty > type.maxPerOrder) problems.push(`${type.name}: maksimal ${type.maxPerOrder} per transaksi.`);
        }
    }

    const rules = points.data?.rules;
    const balance = points.data?.balance ?? 0;
    const maxPoints = rules ? maxRedeemablePoints(subtotal, balance, rules) : 0;
    const [usePoints, setUsePoints] = useState(false);
    const [pointsInput, setPointsInput] = useState(0);
    const pointsUsed = usePoints ? Math.min(Math.max(Math.floor(pointsInput) || 0, 0), maxPoints) : 0;
    const price = rules ? priceOrder(subtotal, pointsUsed, rules) : { subtotal, pointsUsed: 0, discount: 0, total: subtotal, pointsEarned: 0 };

    const [submitError, setSubmitError] = useState("");
    const create = useMutation({
        mutationFn: async () =>
            (await orderServices.create({
                eventId: event.data!._id,
                items: lines.map((line) => ({ ticketTypeId: line.type._id, qty: line.qty })),
                // Field dikirim hanya bila dipakai (order Rp0 menolak poin).
                ...(pointsUsed > 0 && { pointsUsed }),
            })).data.data,
        onMutate: () => setSubmitError(""),
        onSuccess: (order) => {
            void queryClient.invalidateQueries({ queryKey: eventKeys.all });
            void queryClient.invalidateQueries({ queryKey: ["points"] });
            void queryClient.invalidateQueries({ queryKey: ["me"] });
            void queryClient.invalidateQueries({ queryKey: ["orders"] });
            // Pindah dari halaman checkout: refresh/back tidak bisa membuat order kedua.
            void router.replace(
                order.status === "pending" ? `/payment-status/${order.orderCode}?pay=1` : `/payment-status/${order.orderCode}`,
            );
        },
        onError: (error) => {
            setSubmitError(getErrorMessage(error, "Gagal membuat pesanan."));
            // Stok atau status acara mungkin berubah: ambil data terbaru.
            void event.refetch();
        },
    });

    return {
        slug,
        event,
        points,
        lines,
        totalQty,
        price,
        balance,
        maxPoints,
        usePoints,
        setUsePoints: (value: boolean) => {
            setUsePoints(value);
            setPointsInput(value ? maxPoints : 0);
        },
        pointsInput,
        setPointsInput,
        problems,
        submitError,
        isSubmitting: create.isPending || create.isSuccess,
        submit: () => {
            if (create.isPending || create.isSuccess || problems.length > 0 || !event.data) return;
            create.mutate();
        },
    };
};

export default useCheckout;
