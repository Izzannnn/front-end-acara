import { Pagination, Select, SelectItem, Textarea } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { AnnouncementTarget, IAnnouncement } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime } from "@/utils/format";
import { EventPicker, num } from "../shared";

const TARGETS: { key: AnnouncementTarget; label: string; hint: string }[] = [
    { key: "all", label: "Semua member", hint: "Acara boleh dipilih sebagai tautan (opsional)." },
    { key: "wishlist", label: "Yang me-wishlist acara", hint: "Member yang menyimpan acara ini di wishlist." },
    { key: "buyers", label: "Pembeli acara", hint: "Member dengan order lunas di acara ini." },
];
const targetLabel = (t: string) => TARGETS.find((x) => x.key === t)?.label ?? t;
const EMPTY = { title: "", message: "", target: "all" as AnnouncementTarget, eventId: "" };

const AnnouncementForm = () => {
    const queryClient = useQueryClient();
    const [form, setForm] = useState(EMPTY);
    const [touched, setTouched] = useState(false);
    const title = form.title.trim();
    const message = form.message.trim();
    const errors = {
        title: !title ? "Judul wajib diisi" : title.length > 100 ? "Maksimal 100 karakter" : "",
        message: !message ? "Isi wajib diisi" : message.length > 500 ? "Maksimal 500 karakter" : "",
        eventId: form.target !== "all" && !form.eventId ? "Pilih acara" : "",
    };
    const invalid = Object.values(errors).some(Boolean);

    const send = useMutation({
        mutationFn: async () => (await adminServices.createAnnouncement({ title, message, target: form.target, eventId: form.eventId || null })).data.data,
        onSuccess: (data) => {
            toast.success(`Pengumuman terkirim ke ${num(data.recipientCount)} member.`);
            setForm(EMPTY);
            setTouched(false);
            void queryClient.invalidateQueries({ queryKey: ["admin", "announcements"] });
        },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal mengirim pengumuman.")),
    });
    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

    return (
        <form
            noValidate
            className="space-y-4"
            onSubmit={(e: FormEvent) => {
                e.preventDefault();
                setTouched(true);
                if (!invalid && !send.isPending) send.mutate();
            }}
        >
            <Input label="Judul" value={form.title} onValueChange={(v) => set("title", v)} maxLength={100} isInvalid={touched && Boolean(errors.title)} errorMessage={errors.title} description={`${title.length}/100`} />
            <Textarea label="Isi" variant="bordered" value={form.message} onValueChange={(v) => set("message", v)} maxLength={500} minRows={3} isInvalid={touched && Boolean(errors.message)} errorMessage={errors.message} description={`${message.length}/500`} />
            <Select label="Penerima" variant="bordered" selectedKeys={[form.target]} onChange={(e) => set("target", (e.target.value || "all") as AnnouncementTarget)} disallowEmptySelection description={TARGETS.find((t) => t.key === form.target)?.hint}>
                {TARGETS.map((t) => <SelectItem key={t.key}>{t.label}</SelectItem>)}
            </Select>
            <EventPicker
                label={form.target === "all" ? "Acara (opsional)" : "Acara"}
                emptyLabel={form.target === "all" ? "Tanpa acara" : undefined}
                statuses={["published", "cancelled"]}
                value={form.eventId}
                onChange={(id) => set("eventId", id)}
                isInvalid={touched && Boolean(errors.eventId)}
                errorMessage={errors.eventId}
            />
            <p className="text-xs text-[#8A7D70]">Dikirim langsung sebagai notifikasi di aplikasi dan tidak bisa diedit.</p>
            <Button calm type="submit" isLoading={send.isPending} isDisabled={send.isPending}>Kirim Pengumuman</Button>
        </form>
    );
};

const History = () => {
    const { isReady } = useViewer();
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [deleting, setDeleting] = useState<IAnnouncement | null>(null);
    const list = useQuery({
        queryKey: ["admin", "announcements", page],
        queryFn: async () => (await adminServices.announcements(page)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const remove = useMutation({
        mutationFn: (id: string) => adminServices.removeAnnouncement(id),
        onSuccess: () => {
            toast.success("Dihapus dari riwayat.");
            setDeleting(null);
            void queryClient.invalidateQueries({ queryKey: ["admin", "announcements"] });
        },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal menghapus.")),
    });
    const items = list.data?.data ?? [];
    const totalPages = list.data?.pagination.totalPages ?? 1;

    if (list.isPending) return <div className="space-y-2">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>;
    if (list.isError) return <ErrorState message={getErrorMessage(list.error, "Gagal memuat riwayat.")} onRetry={() => void list.refetch()} />;
    if (items.length === 0) return <EmptyState title="Belum ada pengumuman" />;

    return (
        <>
            <ul className={`divide-y divide-ink/10 ${list.isPlaceholderData ? "opacity-60" : ""}`}>
                {items.map((a) => (
                    <li key={a._id} className="flex gap-3 py-3">
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">{a.title}</p>
                            <p className="whitespace-pre-line text-sm text-[#5C5045]">{a.message}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#8A7D70]">
                                <Badge tone="neutral">{targetLabel(a.target)}</Badge>
                                {a.eventId && <span>{a.eventId.title}</span>}
                                <span>{formatDateTime(a.createdAt)}</span>
                                <span>{num(a.recipientCount)} penerima</span>
                                {a.createdBy && <span>oleh {a.createdBy.fullname}</span>}
                            </div>
                        </div>
                        <Button calm isIconOnly size="sm" variant="ghost" aria-label={`Hapus ${a.title}`} onPress={() => setDeleting(a)}><FiTrash2 /></Button>
                    </li>
                ))}
            </ul>
            {totalPages > 1 && <div className="mt-3 flex justify-center"><Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls /></div>}
            <ConfirmModal isOpen={Boolean(deleting)} title="Hapus dari riwayat?" danger confirmLabel="Hapus" isLoading={remove.isPending}
                onConfirm={() => { if (deleting && !remove.isPending) remove.mutate(deleting._id); }} onClose={() => setDeleting(null)}>
                Notifikasi yang sudah diterima member tidak ikut terhapus.
            </ConfirmModal>
        </>
    );
};

const Announcements = () => (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Card calm className="h-fit p-4">
            <h2 className="mb-4 font-display text-lg font-bold">Kirim pengumuman</h2>
            <AnnouncementForm />
        </Card>
        <Card calm className="p-4">
            <h2 className="mb-2 font-display text-lg font-bold">Riwayat</h2>
            <History />
        </Card>
    </div>
);

export default Announcements;
