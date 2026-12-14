import { Modal, ModalBody, ModalContent, ModalHeader, Pagination, Select, SelectItem } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSearch } from "react-icons/fi";
import UserAvatar from "@/components/commons/UserAvatar";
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
import { IAdminUser } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime, formatRupiah } from "@/utils/format";
import { num, ORDER_STATUS, useDebouncedValue } from "../shared";

const LIMIT = 15;
const STATUSES = [
    { key: "", label: "Semua akun" },
    { key: "active", label: "Aktif" },
    { key: "disabled", label: "Nonaktif" },
];

const AccountBadge = ({ user }: { user: IAdminUser }) =>
    user.isDisabled ? <Badge tone="danger">Nonaktif</Badge> : !user.isActive ? <Badge tone="warning">Belum aktivasi</Badge> : <Badge tone="brand">Aktif</Badge>;

const UserDetail = ({ id }: { id: string }) => {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [confirming, setConfirming] = useState(false);
    const detail = useQuery({
        queryKey: ["admin", "users", "detail", id, page],
        queryFn: async () => (await adminServices.user(id, page)).data,
        placeholderData: (prev) => prev,
    });
    const user = detail.data?.data.user;
    const toggle = useMutation({
        mutationFn: async () => (await adminServices.setUserDisabled(id, !user?.isDisabled)).data.data,
        onSuccess: (updated) => {
            toast.success(updated.isDisabled ? "Akun dinonaktifkan." : "Akun diaktifkan.");
            setConfirming(false);
            void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
        onError: (error) => {
            setConfirming(false);
            toast.error(getErrorMessage(error, "Gagal mengubah status akun."));
        },
    });

    if (detail.isError) return <ErrorState message={getErrorMessage(detail.error, "Gagal memuat pengguna.")} onRetry={() => void detail.refetch()} />;
    if (!user || !detail.data) return <div className="space-y-2 pb-4"><Skeleton className="h-16" /><Skeleton className="h-40" /></div>;
    const { orders } = detail.data.data;
    const totalPages = detail.data.pagination.totalPages;

    return (
        <div className="space-y-4 pb-4 text-sm">
            <div className="flex items-center gap-3">
                <UserAvatar name={user.fullname} src={user.profilePicture} className="h-14 w-14 text-lg" />
                <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold">{user.fullname}</p>
                    <p className="truncate text-[#6F6256]">@{user.username} · {user.email}</p>
                    <div className="mt-1"><AccountBadge user={user} /></div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <p>No. HP<span className="block font-semibold">{user.phone || "-"}</span></p>
                <p>Saldo poin<span className="block font-semibold">{num(user.points)}</span></p>
                <p className="col-span-2">Terdaftar<span className="block font-semibold">{formatDateTime(user.createdAt)}</span></p>
            </div>
            <Button calm size="sm" variant={user.isDisabled ? "primary" : "danger"} onPress={() => setConfirming(true)} isDisabled={toggle.isPending}>
                {user.isDisabled ? "Aktifkan akun" : "Nonaktifkan akun"}
            </Button>

            <section>
                <h3 className="font-display font-bold">Riwayat order ({num(detail.data.pagination.total)})</h3>
                {orders.length === 0 ? <p className="text-[#6F6256]">Belum pernah order.</p> : (
                    <ul className={`divide-y divide-ink/10 ${detail.isPlaceholderData ? "opacity-60" : ""}`}>
                        {orders.map((o) => (
                            <li key={o._id} className="flex items-center justify-between gap-3 py-2">
                                <div className="min-w-0">
                                    <p className="truncate font-medium">{o.eventId?.title ?? "(acara terhapus)"}</p>
                                    <p className="text-xs text-[#8A7D70]">{o.orderCode} · {formatDateTime(o.createdAt)}</p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="font-semibold">{formatRupiah(o.total)}</p>
                                    <Badge tone={ORDER_STATUS[o.status]?.tone}>{ORDER_STATUS[o.status]?.label ?? o.status}</Badge>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {totalPages > 1 && <div className="mt-2 flex justify-center"><Pagination size="sm" total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} /></div>}
            </section>

            <ConfirmModal
                isOpen={confirming}
                title={user.isDisabled ? `Aktifkan ${user.fullname}?` : `Nonaktifkan ${user.fullname}?`}
                confirmLabel={user.isDisabled ? "Aktifkan" : "Nonaktifkan"}
                danger={!user.isDisabled}
                isLoading={toggle.isPending}
                onConfirm={() => { if (!toggle.isPending) toggle.mutate(); }}
                onClose={() => setConfirming(false)}
            >
                {user.isDisabled
                    ? "Pengguna bisa login dan membeli tiket lagi."
                    : "Pengguna langsung keluar dari semua perangkat dan tidak bisa login. Tiket yang sudah dibeli tetap berlaku."}
            </ConfirmModal>
        </div>
    );
};

const Users = () => {
    const { isReady } = useViewer();
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput);
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);

    useEffect(() => setPage(1), [search, status]);

    const params = { page, limit: LIMIT, ...(search && { search }), ...(status && { status }) };
    const users = useQuery({
        queryKey: ["admin", "users", "list", params],
        queryFn: async () => (await adminServices.users(params)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const items = users.data?.data ?? [];
    const totalPages = users.data?.pagination.totalPages ?? 1;

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
                <Input aria-label="Cari pengguna" placeholder="Nama, email, atau username" startContent={<FiSearch aria-hidden="true" />} value={searchInput} onValueChange={setSearchInput} maxLength={100} isClearable onClear={() => setSearchInput("")} className="sm:max-w-xs" />
                <Select aria-label="Filter status akun" selectedKeys={[status]} onChange={(e) => setStatus(e.target.value)} variant="bordered" className="sm:max-w-[200px]" disallowEmptySelection>
                    {STATUSES.map((s) => <SelectItem key={s.key}>{s.label}</SelectItem>)}
                </Select>
            </div>

            <Card calm className="overflow-x-auto">
                {users.isPending ? (
                    <div className="space-y-2 p-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
                ) : users.isError ? (
                    <ErrorState message={getErrorMessage(users.error, "Gagal memuat pengguna.")} onRetry={() => void users.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState title={search || status ? "Tidak ada pengguna yang cocok" : "Belum ada member"} />
                ) : (
                    <table className={`w-full min-w-[640px] text-left text-sm ${users.isPlaceholderData ? "opacity-60" : ""}`}>
                        <thead className="border-b border-ink/10 text-xs text-[#6F6256]">
                            <tr><th className="p-3">Member</th><th>Email</th><th className="text-right">Poin</th><th>Terdaftar</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                            {items.map((u) => (
                                <tr key={u._id} className="cursor-pointer hover:bg-sand/40" onClick={() => setOpenId(u._id)}>
                                    <td className="p-3">
                                        <button type="button" className="flex items-center gap-2 text-left font-medium hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" onClick={(e) => { e.stopPropagation(); setOpenId(u._id); }}>
                                            <UserAvatar name={u.fullname} src={u.profilePicture} className="h-8 w-8 text-xs" />
                                            <span><span className="block max-w-[180px] truncate">{u.fullname}</span><span className="block text-xs text-[#8A7D70]">@{u.username}</span></span>
                                        </button>
                                    </td>
                                    <td className="max-w-[220px] truncate">{u.email}</td>
                                    <td className="text-right">{num(u.points)}</td>
                                    <td className="text-xs">{formatDateTime(u.createdAt)}</td>
                                    <td className="p-3"><AccountBadge user={u} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </Card>
            {totalPages > 1 && (
                <div className="flex justify-center"><Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls /></div>
            )}

            <Modal isOpen={Boolean(openId)} onClose={() => setOpenId(null)} placement="center" scrollBehavior="inside">
                <ModalContent>
                    <ModalHeader className="font-display">Detail pengguna</ModalHeader>
                    <ModalBody>{openId && <UserDetail id={openId} />}</ModalBody>
                </ModalContent>
            </Modal>
        </div>
    );
};

export default Users;
