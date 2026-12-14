import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useState } from "react";
import toast from "react-hot-toast";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import adminServices from "@/services/admin.service";
import { IAdminEventDetail } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { adminEventBadge } from "../Events/eventStatus";

type TAction = "publish" | "draft" | "close" | "open" | "cancel" | "delete";

const CONFIRM: Record<TAction, { title: string; body: string; label: string; danger?: boolean }> = {
    publish: { title: "Publish acara?", body: "Acara akan tampil di Home dan tiket bisa dibeli sesuai jadwal penjualan.", label: "Publish" },
    draft: { title: "Kembalikan ke draft?", body: "Acara disembunyikan dari publik. Hanya bisa bila belum ada penjualan.", label: "Jadikan draft" },
    close: { title: "Tutup penjualan?", body: "Pembeli tidak bisa membeli tiket baru. Tiket yang sudah dibeli tetap berlaku. Penjualan bisa dibuka lagi.", label: "Tutup penjualan" },
    open: { title: "Buka kembali penjualan?", body: "Tiket bisa dibeli lagi sesuai jadwal dan kuota.", label: "Buka penjualan" },
    cancel: {
        title: "Batalkan acara?",
        body: "Tindakan ini tidak bisa dibatalkan. Penjualan ditutup. Order yang belum dibayar dibatalkan (kuota dan poin dikembalikan). Pembeli yang sudah bayar mendapat kembali poin yang dipakai dan diberi notifikasi; pengembalian uang diurus manual oleh admin. Acara tidak bisa diedit lagi.",
        label: "Ya, batalkan acara",
        danger: true,
    },
    delete: { title: "Hapus acara?", body: "Acara dan jenis tiketnya dihapus permanen. Hanya bisa bila belum ada tiket terjual atau dipesan.", label: "Hapus permanen", danger: true },
};

const EventActions = ({ event, onChanged }: { event: IAdminEventDetail; onChanged: () => void }) => {
    const router = useRouter();
    const [pending, setPending] = useState<TAction | null>(null);
    const badge = adminEventBadge(event);
    const cancelled = event.status === "cancelled";

    const run = useMutation({
        mutationFn: async (action: TAction): Promise<void> => {
            switch (action) {
                case "publish": await adminServices.setEventStatus(event._id, "published"); return;
                case "draft": await adminServices.setEventStatus(event._id, "draft"); return;
                case "close": await adminServices.setSalesClosed(event._id, true); return;
                case "open": await adminServices.setSalesClosed(event._id, false); return;
                case "cancel": await adminServices.cancelEvent(event._id); return;
                case "delete": await adminServices.removeEvent(event._id); return;
            }
        },
        onSuccess: (_res, action) => {
            setPending(null);
            toast.success("Berhasil.");
            // Hapus: pindah dulu supaya detail yang sudah tidak ada tidak dimuat ulang.
            if (action === "delete") void router.replace("/admin/events").then(onChanged);
            else onChanged();
        },
        onError: (error) => {
            setPending(null);
            toast.error(getErrorMessage(error, "Aksi gagal."));
        },
    });

    const action = (key: TAction, label: string, variant: "secondary" | "danger" = "secondary") => (
        <Button calm size="sm" variant={variant} onPress={() => setPending(key)} isDisabled={run.isPending}>{label}</Button>
    );

    return (
        <Card calm className="flex flex-wrap items-center gap-2 p-4">
            <Badge tone={badge.tone}>{badge.label}</Badge>
            {event.status === "published" && <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="text-sm text-brand underline">Lihat halaman publik</a>}
            <div className="flex flex-wrap gap-2 sm:ml-auto">
                {event.status === "draft" && action("publish", "Publish")}
                {event.status === "published" && action("draft", "Jadikan draft")}
                {event.status === "published" && (event.salesClosed ? action("open", "Buka penjualan") : action("close", "Tutup penjualan"))}
                {!cancelled && event.status === "published" && action("cancel", "Batalkan acara", "danger")}
                {!cancelled && action("delete", "Hapus", "danger")}
            </div>
            {pending && (
                <ConfirmModal isOpen title={CONFIRM[pending].title} confirmLabel={CONFIRM[pending].label} danger={CONFIRM[pending].danger}
                    isLoading={run.isPending} onConfirm={() => run.mutate(pending)} onClose={() => !run.isPending && setPending(null)}>
                    {CONFIRM[pending].body}
                </ConfirmModal>
            )}
        </Card>
    );
};

export default EventActions;
