import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Pagination, Select, SelectItem, Switch, Tab, Tabs } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import ImageUpload from "@/components/commons/ImageUpload";
import UserAvatar from "@/components/commons/UserAvatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { eventKeys } from "@/hooks/useEventQueries";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { IAdminMaster, MasterKind } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";

const LIMIT = 15;
const KINDS: { key: MasterKind; label: string; noun: string }[] = [
    { key: "genres", label: "Genre", noun: "genre" },
    { key: "cities", label: "Kota", noun: "kota" },
    { key: "artists", label: "Artis/Band", noun: "artis" },
];
const ARTIST_TYPES = [
    { key: "solo", label: "Solo" },
    { key: "band", label: "Band" },
    { key: "grup", label: "Grup" },
];
const typeLabel = (t?: string) => ARTIST_TYPES.find((x) => x.key === t)?.label ?? "-";

const useRefresh = () => {
    const queryClient = useQueryClient();
    return () => {
        void queryClient.invalidateQueries({ queryKey: ["admin", "masters"] });
        void queryClient.invalidateQueries({ queryKey: ["genres"] });
        void queryClient.invalidateQueries({ queryKey: ["cities"] });
        void queryClient.invalidateQueries({ queryKey: eventKeys.all });
    };
};

const MasterModal = (props: { kind: MasterKind; noun: string; item: IAdminMaster | null; isOpen: boolean; onClose: () => void }) => {
    const { kind, noun, item, isOpen, onClose } = props;
    const refresh = useRefresh();
    const [name, setName] = useState("");
    const [type, setType] = useState("solo");
    const [photo, setPhoto] = useState<string | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        setName(item?.name ?? "");
        setType(item?.type ?? "solo");
        setPhoto(item?.photo ?? null);
        setError("");
    }, [isOpen, item]);

    const save = useMutation({
        mutationFn: async () => {
            const payload = kind === "artists" ? { name: name.trim(), type: type as IAdminMaster["type"], photo } : { name: name.trim() };
            if (item) await adminServices.updateMaster(kind, item._id, payload);
            else await adminServices.createMaster(kind, payload);
        },
        onSuccess: () => {
            refresh();
            toast.success(item ? "Perubahan disimpan." : `${noun[0].toUpperCase()}${noun.slice(1)} ditambahkan.`);
            onClose();
        },
        onError: (err) => setError(getErrorMessage(err, "Gagal menyimpan.")),
    });
    const nameError = !name.trim() ? "Nama wajib diisi" : name.trim().length > 100 ? "Maksimal 100 karakter" : "";

    return (
        <Modal isOpen={isOpen} onClose={onClose} placement="center" isDismissable={!save.isPending} scrollBehavior="inside">
            <ModalContent>
                <form noValidate onSubmit={(e) => { e.preventDefault(); if (nameError) setError(nameError); else if (!save.isPending) save.mutate(); }}>
                    <ModalHeader className="font-display">{item ? `Edit ${noun}` : `Tambah ${noun}`}</ModalHeader>
                    <ModalBody>
                        <Input label="Nama" value={name} onValueChange={setName} isRequired maxLength={100} autoFocus />
                        {kind === "artists" && (
                            <>
                                <Select label="Tipe" variant="bordered" disallowEmptySelection selectedKeys={[type]} onChange={(e) => e.target.value && setType(e.target.value)}>
                                    {ARTIST_TYPES.map((t) => <SelectItem key={t.key}>{t.label}</SelectItem>)}
                                </Select>
                                <ImageUpload label="Foto (opsional)" value={photo} onChange={setPhoto} aspect="aspect-square max-w-[160px]" />
                            </>
                        )}
                        {error && <p role="alert" className="rounded-lg bg-danger-50 p-2 text-sm text-danger">{error}</p>}
                    </ModalBody>
                    <ModalFooter>
                        <Button calm variant="secondary" onPress={onClose} isDisabled={save.isPending}>Batal</Button>
                        <Button calm type="submit" isLoading={save.isPending}>Simpan</Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    );
};

const MasterTable = ({ kind, noun }: { kind: MasterKind; noun: string }) => {
    const { isReady } = useViewer();
    const refresh = useRefresh();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [isActive, setIsActive] = useState("");
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState<IAdminMaster | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleting, setDeleting] = useState<IAdminMaster | null>(null);

    useEffect(() => {
        const id = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 400);
        return () => clearTimeout(id);
    }, [searchInput]);

    const params = { page, limit: LIMIT, ...(search && { search }), ...(isActive && { isActive }) };
    const list = useQuery({
        queryKey: ["admin", "masters", kind, "list", params],
        queryFn: async () => (await adminServices.masters(kind, params)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const toggle = useMutation({
        mutationFn: (item: IAdminMaster) => adminServices.setMasterActive(kind, item._id, !item.isActive),
        onSuccess: refresh,
        onError: (err) => toast.error(getErrorMessage(err, "Gagal mengubah status.")),
    });
    const remove = useMutation({
        mutationFn: (item: IAdminMaster) => adminServices.removeMaster(kind, item._id),
        onSuccess: () => { setDeleting(null); refresh(); toast.success("Dihapus."); },
        // 409: sudah dipakai acara -> tampilkan pesan backend.
        onError: (err) => { setDeleting(null); toast.error(getErrorMessage(err, "Gagal menghapus."), { duration: 6000 }); },
    });

    const items = list.data?.data ?? [];
    const totalPages = list.data?.pagination.totalPages ?? 1;

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Input aria-label={`Cari ${noun}`} placeholder={`Cari ${noun}`} startContent={<FiSearch aria-hidden="true" />} value={searchInput} onValueChange={setSearchInput} maxLength={100} isClearable onClear={() => setSearchInput("")} className="sm:max-w-xs" />
                <Select aria-label="Filter status" variant="bordered" disallowEmptySelection selectedKeys={[isActive]} onChange={(e) => { setIsActive(e.target.value); setPage(1); }} className="sm:max-w-[180px]">
                    <SelectItem key="">Semua status</SelectItem>
                    <SelectItem key="true">Aktif</SelectItem>
                    <SelectItem key="false">Nonaktif</SelectItem>
                </Select>
                <Button calm startContent={<FiPlus />} className="sm:ml-auto" onPress={() => { setEditing(null); setModalOpen(true); }}>Tambah {noun}</Button>
            </div>

            <Card calm className="overflow-x-auto">
                {list.isPending ? (
                    <div className="space-y-2 p-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
                ) : list.isError ? (
                    <ErrorState message={getErrorMessage(list.error, "Gagal memuat data.")} onRetry={() => void list.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState title={search || isActive ? "Tidak ada yang cocok" : `Belum ada ${noun}`} />
                ) : (
                    <table className={`w-full min-w-[520px] text-left text-sm ${list.isPlaceholderData ? "opacity-60" : ""}`}>
                        <thead className="border-b border-ink/10 text-xs text-[#6F6256]">
                            <tr><th className="p-3">Nama</th>{kind === "artists" && <th>Tipe</th>}<th>Aktif</th><th className="p-3 text-right">Aksi</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                            {items.map((item) => (
                                <tr key={item._id}>
                                    <td className="p-3">
                                        <span className="flex items-center gap-2">
                                            {kind === "artists" && <UserAvatar name={item.name} src={item.photo ?? undefined} className="h-8 w-8" />}
                                            {item.name}
                                        </span>
                                    </td>
                                    {kind === "artists" && <td>{typeLabel(item.type)}</td>}
                                    <td>
                                        <Switch size="sm" aria-label={`${item.isActive ? "Nonaktifkan" : "Aktifkan"} ${item.name}`} isSelected={item.isActive}
                                            isDisabled={toggle.isPending && toggle.variables?._id === item._id} onValueChange={() => toggle.mutate(item)} />
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-1">
                                            <Button calm isIconOnly size="sm" variant="ghost" aria-label={`Edit ${item.name}`} onPress={() => { setEditing(item); setModalOpen(true); }}><FiEdit2 /></Button>
                                            <Button calm isIconOnly size="sm" variant="ghost" className="text-danger" aria-label={`Hapus ${item.name}`} onPress={() => setDeleting(item)}><FiTrash2 /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </Card>

            {totalPages > 1 && <div className="flex justify-center"><Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls /></div>}

            <MasterModal kind={kind} noun={noun} item={editing} isOpen={modalOpen} onClose={() => setModalOpen(false)} />
            <ConfirmModal isOpen={Boolean(deleting)} title={`Hapus ${deleting?.name ?? ""}?`} danger confirmLabel="Hapus" isLoading={remove.isPending}
                onConfirm={() => deleting && remove.mutate(deleting)} onClose={() => !remove.isPending && setDeleting(null)}>
                Data yang sudah dipakai acara tidak bisa dihapus. Nonaktifkan saja supaya tidak muncul di pilihan.
            </ConfirmModal>
        </div>
    );
};

const Categories = () => {
    const router = useRouter();
    const tab = KINDS.find((k) => k.key === router.query.tab)?.key ?? "genres";
    const current = KINDS.find((k) => k.key === tab)!;
    return (
        <div className="space-y-4">
            <Tabs aria-label="Jenis kategori" selectedKey={tab}
                onSelectionChange={(key) => void router.replace({ pathname: router.pathname, query: { tab: String(key) } }, undefined, { shallow: true })}>
                {KINDS.map((k) => <Tab key={k.key} title={k.label} />)}
            </Tabs>
            <MasterTable key={tab} kind={tab} noun={current.noun} />
        </div>
    );
};

export default Categories;
