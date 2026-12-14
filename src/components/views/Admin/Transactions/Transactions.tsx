import { Modal, ModalBody, ModalContent, ModalHeader, Pagination, Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiAlertTriangle, FiSearch } from "react-icons/fi";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime, formatEventDateTime, formatRupiah } from "@/utils/format";
import { EventPicker, num, ORDER_STATUS, rangeError, rangeParams, useDebouncedValue } from "../shared";

const LIMIT = 15;
const STATUSES = [{ key: "", label: "Semua status" }, ...Object.entries(ORDER_STATUS).map(([key, s]) => ({ key, label: s.label }))];
const FAILURE: Record<string, string> = {
    event_cancelled: "Acara dibatalkan",
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex justify-between gap-4 py-1.5 text-sm"><span className="text-[#6F6256]">{label}</span><span className="text-right font-medium">{children}</span></div>
);

const OrderDetail = ({ id }: { id: string }) => {
    const order = useQuery({
        queryKey: ["admin", "orders", "detail", id],
        queryFn: async () => (await adminServices.order(id)).data.data,
    });
    if (order.isError) return <ErrorState message={getErrorMessage(order.error, "Gagal memuat order.")} onRetry={() => void order.refetch()} />;
    const o = order.data;
    if (!o) return <div className="space-y-2 pb-4"><Skeleton className="h-6" /><Skeleton className="h-32" /><Skeleton className="h-20" /></div>;
    const status = ORDER_STATUS[o.status];
    const typeName = new Map(o.items.map((i) => [i.ticketTypeId, i.name]));

    return (
        <div className="space-y-4 pb-4">
            <div className="flex flex-wrap items-center gap-2">
                <Badge tone={status?.tone}>{status?.label ?? o.status}</Badge>
                {o.failureReason && <Badge tone="neutral">{FAILURE[o.failureReason] ?? o.failureReason}</Badge>}
                {o.eventId?.status === "cancelled" && o.status === "paid" && <Badge tone="danger">Perlu refund manual</Badge>}
            </div>
            {o.lateSettlement && (
                <p className="flex gap-2 rounded-xl bg-warning-50 p-3 text-sm text-warning-700">
                    <FiAlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>Pembayaran telat: Midtrans melaporkan {o.lateSettlement.transactionStatus} pada {formatDateTime(o.lateSettlement.at)} ({formatRupiah(Number(o.lateSettlement.grossAmount) || 0)}) setelah order dilepas. Tiket tidak terbit. Tangani manual (refund atau hubungi pembeli).</span>
                </p>
            )}
            <section>
                <h3 className="font-display font-bold">Pembeli</h3>
                <Row label="Nama">{o.userId?.fullname ?? "-"}</Row>
                <Row label="Email"><span className="break-all">{o.userId?.email ?? "-"}</span></Row>
                <Row label="No. HP">{o.userId?.phone || "-"}</Row>
            </section>
            <section>
                <h3 className="font-display font-bold">Acara</h3>
                {o.eventId ? (
                    <>
                        <Row label="Judul"><Link href={`/admin/events/${o.eventId._id}`} className="hover:text-brand">{o.eventId.title}</Link></Row>
                        <Row label="Jadwal">{formatEventDateTime(o.eventId.startAt, o.eventId.timezone)}</Row>
                    </>
                ) : <p className="text-sm text-[#6F6256]">Acara sudah dihapus.</p>}
            </section>
            <section>
                <h3 className="font-display font-bold">Rincian</h3>
                {o.items.map((i) => <Row key={i.ticketTypeId} label={`${i.name} × ${i.qty}`}>{formatRupiah(i.price * i.qty)}</Row>)}
                <Row label="Subtotal">{formatRupiah(o.subtotal)}</Row>
                {o.pointsUsed > 0 && <Row label={`Poin dipakai (${num(o.pointsUsed)})`}>-{formatRupiah(o.discount)}</Row>}
                <Row label="Total dibayar"><span className="font-bold">{formatRupiah(o.total)}</span></Row>
                <Row label="Poin didapat">{num(o.pointsEarned)}</Row>
            </section>
            <section>
                <h3 className="font-display font-bold">Pembayaran</h3>
                <Row label="Dibuat">{formatDateTime(o.createdAt)}</Row>
                <Row label="Batas bayar">{formatDateTime(o.expiredAt)}</Row>
                <Row label="Dibayar">{o.paidAt ? formatDateTime(o.paidAt) : "-"}</Row>
                <Row label="Metode">{o.midtrans?.paymentType ?? "-"}</Row>
                <Row label="ID transaksi Midtrans"><span className="break-all">{o.midtrans?.transactionId ?? "-"}</span></Row>
            </section>
            {o.tickets.length > 0 && (
                <section>
                    <h3 className="font-display font-bold">Tiket ({o.tickets.length})</h3>
                    <ul className="divide-y divide-ink/10 text-sm">
                        {o.tickets.map((t) => (
                            <li key={t._id} className="flex items-center justify-between gap-3 py-1.5">
                                <span><span className="font-mono">{t.code}</span><span className="block text-xs text-[#8A7D70]">{typeName.get(t.ticketTypeId) ?? ""}</span></span>
                                {t.status === "used" ? <Badge tone="neutral">Dipakai {t.usedAt ? formatDateTime(t.usedAt) : ""}</Badge> : <Badge tone="brand">Belum dipakai</Badge>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
};

const Transactions = () => {
    const { isReady } = useViewer();
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput);
    const [status, setStatus] = useState("");
    const [eventId, setEventId] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);
    const dateError = rangeError(dateFrom, dateTo);

    useEffect(() => setPage(1), [search, status, eventId, dateFrom, dateTo]);

    const params = { page, limit: LIMIT, ...(search && { search }), ...(status && { status }), ...(eventId && { eventId }), ...(!dateError && rangeParams(dateFrom, dateTo)) };
    const orders = useQuery({
        queryKey: ["admin", "orders", "list", params],
        queryFn: async () => (await adminServices.orders(params)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const items = orders.data?.data ?? [];
    const totalPages = orders.data?.pagination.totalPages ?? 1;
    const filtered = Boolean(search || status || eventId || dateFrom || dateTo);

    return (
        <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Input aria-label="Cari order" placeholder="Kode order / email" startContent={<FiSearch aria-hidden="true" />} value={searchInput} onValueChange={setSearchInput} maxLength={100} isClearable onClear={() => setSearchInput("")} />
                <Select aria-label="Filter status" selectedKeys={[status]} onChange={(e) => setStatus(e.target.value)} variant="bordered" disallowEmptySelection>
                    {STATUSES.map((s) => <SelectItem key={s.key}>{s.label}</SelectItem>)}
                </Select>
                <EventPicker label="Acara" emptyLabel="Semua acara" value={eventId} onChange={setEventId} />
                <Input type="date" label="Dari" value={dateFrom} onValueChange={setDateFrom} isInvalid={Boolean(dateError)} errorMessage={dateError} />
                <Input type="date" label="Sampai" value={dateTo} onValueChange={setDateTo} isInvalid={Boolean(dateError)} />
            </div>
            <p className="text-xs text-[#8A7D70]">Tanggal berdasarkan waktu order dibuat (WIB). Klik baris untuk detail. Halaman ini hanya baca.</p>

            <Card calm className="overflow-x-auto">
                {orders.isPending ? (
                    <div className="space-y-2 p-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
                ) : orders.isError ? (
                    <ErrorState message={getErrorMessage(orders.error, "Gagal memuat transaksi.")} onRetry={() => void orders.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState title={filtered ? "Tidak ada transaksi yang cocok" : "Belum ada transaksi"} />
                ) : (
                    <table className={`w-full min-w-[760px] text-left text-sm ${orders.isPlaceholderData ? "opacity-60" : ""}`}>
                        <thead className="border-b border-ink/10 text-xs text-[#6F6256]">
                            <tr><th className="p-3">Order</th><th>Pembeli</th><th>Acara</th><th className="text-right">Total</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                            {items.map((o) => (
                                <tr key={o._id} className="cursor-pointer hover:bg-sand/40" onClick={() => setOpenId(o._id)}>
                                    <td className="p-3">
                                        <button type="button" className="font-mono font-medium hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" onClick={(e) => { e.stopPropagation(); setOpenId(o._id); }}>{o.orderCode}</button>
                                        <span className="block text-xs text-[#8A7D70]">{formatDateTime(o.createdAt)}</span>
                                    </td>
                                    <td><span className="block max-w-[180px] truncate">{o.userId?.fullname ?? "-"}</span><span className="block max-w-[180px] truncate text-xs text-[#8A7D70]">{o.userId?.email}</span></td>
                                    <td><span className="line-clamp-2 max-w-[220px]">{o.eventId?.title ?? "-"}</span></td>
                                    <td className="text-right font-semibold">{formatRupiah(o.total)}</td>
                                    <td className="p-3">
                                        <div className="flex flex-wrap gap-1">
                                            <Badge tone={ORDER_STATUS[o.status]?.tone}>{ORDER_STATUS[o.status]?.label ?? o.status}</Badge>
                                            {o.lateSettlement && <Badge tone="warning">Bayar telat</Badge>}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </Card>

            {totalPages > 1 && (
                <div className="flex justify-center"><Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls /></div>
            )}

            <Modal isOpen={Boolean(openId)} onClose={() => setOpenId(null)} placement="center" scrollBehavior="inside" size="lg">
                <ModalContent>
                    <ModalHeader className="font-display">Detail order</ModalHeader>
                    <ModalBody>{openId && <OrderDetail id={openId} />}</ModalBody>
                </ModalContent>
            </Modal>
        </div>
    );
};

export default Transactions;
