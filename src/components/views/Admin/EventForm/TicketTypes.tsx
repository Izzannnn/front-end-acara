import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Input from "@/components/ui/Input";
import adminServices from "@/services/admin.service";
import { IAdminTicketType, ITicketTypePayload } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatRupiah, isoToZonedInput, zonedInputToIso } from "@/utils/format";

interface IRow {
    key: string;
    saved?: IAdminTicketType;
    name: string;
    price: string;
    quota: string;
    description: string;
    saleStartAt: string;
    saleEndAt: string;
    maxPerOrder: string;
}

const toRow = (t: IAdminTicketType, tz: string): IRow => ({
    key: t._id,
    saved: t,
    name: t.name,
    price: String(t.price),
    quota: String(t.quota),
    description: t.description ?? "",
    saleStartAt: isoToZonedInput(t.saleStartAt, tz),
    saleEndAt: isoToZonedInput(t.saleEndAt, tz),
    maxPerOrder: t.maxPerOrder === null ? "" : String(t.maxPerOrder),
});

const isInt = (v: string, min: number) => /^\d+$/.test(v) && Number(v) >= min;

const validateRow = (r: IRow, tz: string): string => {
    if (!r.name.trim()) return "Nama jenis tiket wajib diisi.";
    if (r.name.trim().length > 100) return "Nama maksimal 100 karakter.";
    if (!isInt(r.price, 0)) return "Harga harus angka bulat ≥ 0.";
    if (!isInt(r.quota, 1)) return "Kuota harus angka bulat ≥ 1.";
    if (r.maxPerOrder && !isInt(r.maxPerOrder, 1)) return "Maks per order harus angka ≥ 1 atau dikosongkan.";
    const start = zonedInputToIso(r.saleStartAt, tz);
    const end = zonedInputToIso(r.saleEndAt, tz);
    if (start && end && end <= start) return "Akhir penjualan harus setelah awal penjualan.";
    return "";
};

const toPayload = (r: IRow, tz: string): ITicketTypePayload => ({
    name: r.name.trim(),
    price: Number(r.price),
    quota: Number(r.quota),
    description: r.description,
    saleStartAt: zonedInputToIso(r.saleStartAt, tz),
    saleEndAt: zonedInputToIso(r.saleEndAt, tz),
    maxPerOrder: r.maxPerOrder ? Number(r.maxPerOrder) : null,
});

const Row = (props: { row: IRow; eventId: string; tz: string; readOnly: boolean; onChange: (row: IRow) => void; onRemoved: () => void; onSaved: () => void }) => {
    const { row, eventId, tz, readOnly, onChange, onRemoved, onSaved } = props;
    const [error, setError] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);
    const hasSales = Boolean(row.saved && row.saved.sold + row.saved.reserved > 0);
    const set = (key: keyof IRow, value: string) => onChange({ ...row, [key]: value });

    const save = useMutation({
        mutationFn: async () => {
            const payload = toPayload(row, tz);
            return row.saved
                ? (await adminServices.updateTicketType(row.saved._id, payload)).data.data
                : (await adminServices.createTicketType(eventId, payload)).data.data;
        },
        onMutate: () => setError(""),
        onSuccess: () => onSaved(),
        onError: (err) => setError(getErrorMessage(err, "Gagal menyimpan jenis tiket.")),
    });
    const remove = useMutation({
        mutationFn: () => adminServices.removeTicketType(row.saved!._id),
        onSuccess: () => { setConfirmDelete(false); onRemoved(); onSaved(); },
        onError: (err) => { setConfirmDelete(false); setError(getErrorMessage(err, "Gagal menghapus jenis tiket.")); },
    });
    const busy = save.isPending || remove.isPending;

    return (
        <Card calm className="space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-3">
                <Input label="Nama" value={row.name} onValueChange={(v) => set("name", v)} isRequired maxLength={100} isReadOnly={readOnly} size="sm" />
                <Input label="Harga (Rp)" type="number" min={0} value={row.price} onValueChange={(v) => set("price", v)} isRequired isReadOnly={readOnly} size="sm"
                    description={hasSales ? "Sudah ada penjualan: harga tidak boleh turun." : undefined} />
                <Input label="Kuota" type="number" min={1} value={row.quota} onValueChange={(v) => set("quota", v)} isRequired isReadOnly={readOnly} size="sm"
                    description={row.saved ? `Terjual ${row.saved.sold}, dipesan ${row.saved.reserved}, sisa ${row.saved.available}` : undefined} />
                <Input label={`Mulai jual (${tz})`} type="datetime-local" value={row.saleStartAt} onValueChange={(v) => set("saleStartAt", v)} isReadOnly={readOnly} size="sm" description="Kosong = langsung dijual" />
                <Input label={`Akhir jual (${tz})`} type="datetime-local" value={row.saleEndAt} onValueChange={(v) => set("saleEndAt", v)} isReadOnly={readOnly} size="sm" description="Kosong = sampai acara mulai" />
                <Input label="Maks per order" type="number" min={1} value={row.maxPerOrder} onValueChange={(v) => set("maxPerOrder", v)} isReadOnly={readOnly} size="sm" description="Kosong = batas global" />
            </div>
            <Input label="Deskripsi" value={row.description} onValueChange={(v) => set("description", v)} isReadOnly={readOnly} size="sm" />
            {error && <p role="alert" className="rounded-lg bg-danger-50 p-2 text-sm text-danger">{error}</p>}
            {!readOnly && (
                <div className="flex flex-wrap justify-end gap-2">
                    <Button calm size="sm" variant="ghost" className="text-danger" isDisabled={busy}
                        onPress={() => (row.saved ? setConfirmDelete(true) : onRemoved())}>
                        {row.saved ? "Hapus" : "Batal"}
                    </Button>
                    <Button calm size="sm" isLoading={save.isPending} isDisabled={busy}
                        onPress={() => { const msg = validateRow(row, tz); if (msg) setError(msg); else save.mutate(); }}>
                        {row.saved ? "Simpan perubahan" : "Simpan jenis tiket"}
                    </Button>
                </div>
            )}
            <ConfirmModal isOpen={confirmDelete} title={`Hapus "${row.name}"?`} danger confirmLabel="Hapus" isLoading={remove.isPending}
                onConfirm={() => remove.mutate()} onClose={() => setConfirmDelete(false)}>
                Jenis tiket hanya bisa dihapus bila belum ada yang terjual atau dipesan, dan bukan satu-satunya jenis tiket di acara yang sudah publish.
            </ConfirmModal>
        </Card>
    );
};

interface PropTypes {
    eventId: string;
    timezone: string;
    ticketTypes: IAdminTicketType[];
    readOnly: boolean;
    onSaved: () => void;
}

// Tiap baris disimpan sendiri supaya pesan dari backend tampil di baris yang bermasalah.
const TicketTypes = ({ eventId, timezone, ticketTypes, readOnly, onSaved }: PropTypes) => {
    const [drafts, setDrafts] = useState<IRow[]>([]);
    const [edits, setEdits] = useState<Record<string, IRow>>({});
    const savedRows = ticketTypes.map((t) => edits[t._id] ?? toRow(t, timezone));

    return (
        <div className="space-y-3">
            {savedRows.length === 0 && drafts.length === 0 && (
                <p className="rounded-lg bg-warning-50 p-3 text-sm text-warning-700">Belum ada jenis tiket. Acara butuh minimal 1 jenis tiket sebelum bisa dipublish.</p>
            )}
            {savedRows.map((row) => (
                <Row key={row.key} row={row} eventId={eventId} tz={timezone} readOnly={readOnly}
                    onChange={(r) => setEdits((e) => ({ ...e, [row.key]: r }))}
                    onRemoved={() => setEdits(({ [row.key]: _gone, ...rest }) => rest)}
                    onSaved={() => { setEdits(({ [row.key]: _gone, ...rest }) => rest); onSaved(); }} />
            ))}
            {drafts.map((row) => (
                <Row key={row.key} row={row} eventId={eventId} tz={timezone} readOnly={readOnly}
                    onChange={(r) => setDrafts((d) => d.map((x) => (x.key === row.key ? r : x)))}
                    onRemoved={() => setDrafts((d) => d.filter((x) => x.key !== row.key))}
                    onSaved={() => { setDrafts((d) => d.filter((x) => x.key !== row.key)); onSaved(); }} />
            ))}
            {!readOnly && (
                <Button calm variant="secondary" size="sm" startContent={<FiPlus />}
                    onPress={() => setDrafts((d) => [...d, { key: `new-${Date.now()}`, name: "", price: "", quota: "", description: "", saleStartAt: "", saleEndAt: "", maxPerOrder: "" }])}>
                    Tambah jenis tiket
                </Button>
            )}
            {ticketTypes.length > 0 && (
                <p className="text-xs text-[#8A7D70]">Harga termurah: {formatRupiah(Math.min(...ticketTypes.map((t) => t.price)))}</p>
            )}
        </div>
    );
};

export default TicketTypes;
