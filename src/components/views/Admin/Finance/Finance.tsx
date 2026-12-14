import { Modal, ModalBody, ModalContent, ModalHeader, Pagination, Select, SelectItem, Tab, Tabs } from "@nextui-org/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiDownload } from "react-icons/fi";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { IFinanceEventRow } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatEventDate, formatRupiah } from "@/utils/format";
import { adminEventBadge } from "../Events/eventStatus";
import { axisLabel, num, rangeError, rangeParams, shortRupiah, Stat } from "../shared";

const LIMIT = 15;
const PERIODS = [
    { key: "7d", label: "7 hari" },
    { key: "30d", label: "30 hari" },
    { key: "monthly", label: "Bulanan" },
];
const DELIMITERS = [
    { key: "semicolon", label: "Titik koma (;) - Excel Indonesia" },
    { key: "comma", label: "Koma (,)" },
];

// Respons blob yang gagal berisi JSON { message } dari backend.
const blobErrorMessage = async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
        try {
            const body = JSON.parse(await error.response.data.text()) as { message?: string };
            if (body.message) return body.message;
        } catch { /* bukan JSON */ }
    }
    return getErrorMessage(error, "Gagal mengunduh CSV.");
};

const fileName = (disposition: unknown) => /filename="?([^";]+)"?/.exec(String(disposition ?? ""))?.[1] ?? "keuangan.csv";

const EventDetail = ({ row, params }: { row: IFinanceEventRow; params: Record<string, string> }) => {
    const detail = useQuery({
        queryKey: ["admin", "finance", "event", row.eventId, params],
        queryFn: async () => (await adminServices.financeEvent(row.eventId, params)).data.data,
    });
    if (detail.isError) return <ErrorState message={getErrorMessage(detail.error, "Gagal memuat rincian.")} onRetry={() => void detail.refetch()} />;
    if (!detail.data) return <div className="space-y-2 pb-4"><Skeleton className="h-16" /><Skeleton className="h-24" /></div>;
    const { totals, ticketTypes } = detail.data;
    return (
        <div className="space-y-4 pb-4 text-sm">
            <div className="grid grid-cols-2 gap-2">
                <p>Order<span className="block font-bold">{num(totals.orders)}</span></p>
                <p>Tiket terjual<span className="block font-bold">{num(totals.ticketsSold)}</span></p>
                <p>Kotor<span className="block font-bold">{formatRupiah(totals.gross)}</span></p>
                <p>Potongan poin<span className="block font-bold">{formatRupiah(totals.pointsDiscount)}</span></p>
                <p className="col-span-2">Bersih<span className="block text-lg font-bold">{formatRupiah(totals.net)}</span></p>
            </div>
            {totals.refundNeeded.orders > 0 && (
                <p className="rounded-xl bg-[#FFD9D6] p-3 text-[#9B1C12]">Acara dibatalkan: {num(totals.refundNeeded.orders)} order ({formatRupiah(totals.refundNeeded.net)}) perlu refund manual.</p>
            )}
            <div>
                <h3 className="font-display font-bold">Per jenis tiket</h3>
                {ticketTypes.length === 0 ? <p className="text-[#6F6256]">Tidak ada penjualan di periode ini.</p> : (
                    <table className="mt-1 w-full text-left">
                        <thead className="text-xs text-[#6F6256]"><tr><th className="py-1">Jenis</th><th className="text-right">Terjual</th><th className="text-right">Kotor</th></tr></thead>
                        <tbody className="divide-y divide-ink/10">
                            {ticketTypes.map((t) => <tr key={t.ticketTypeId}><td className="py-1.5">{t.name}</td><td className="text-right">{num(t.ticketsSold)}</td><td className="text-right">{formatRupiah(t.gross)}</td></tr>)}
                        </tbody>
                    </table>
                )}
                <p className="mt-2 text-xs text-[#8A7D70]">Potongan poin dihitung per order, jadi tidak dibagi per jenis tiket.</p>
            </div>
        </div>
    );
};

const Finance = () => {
    const { isReady } = useViewer();
    const [period, setPeriod] = useState("30d");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [delimiter, setDelimiter] = useState("semicolon");
    const [page, setPage] = useState(1);
    const [openRow, setOpenRow] = useState<IFinanceEventRow | null>(null);
    const dateError = rangeError(dateFrom, dateTo);
    const range = dateError ? {} : rangeParams(dateFrom, dateTo);
    const hasRange = Boolean(range.dateFrom);

    useEffect(() => setPage(1), [dateFrom, dateTo]);

    const summaryParams: Record<string, string> = hasRange ? range : { period };
    const summary = useQuery({
        queryKey: ["admin", "finance", "summary", summaryParams],
        queryFn: async () => (await adminServices.financeSummary(summaryParams)).data.data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const tableParams = { ...range, page, limit: LIMIT };
    const events = useQuery({
        queryKey: ["admin", "finance", "events", tableParams],
        queryFn: async () => (await adminServices.financeEvents(tableParams)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const download = useMutation({
        mutationFn: async () => {
            const res = await adminServices.financeExport({ ...range, delimiter });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName(res.headers["content-disposition"]);
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        onError: async (error) => toast.error(await blobErrorMessage(error)),
    });

    const totals = summary.data?.totals;
    const rows = events.data?.data ?? [];
    const totalPages = events.data?.pagination.totalPages ?? 1;

    return (
        <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Input type="date" label="Dari" value={dateFrom} onValueChange={setDateFrom} isInvalid={Boolean(dateError)} errorMessage={dateError} />
                <Input type="date" label="Sampai" value={dateTo} onValueChange={setDateTo} isInvalid={Boolean(dateError)} />
                <Select label="Pemisah CSV" selectedKeys={[delimiter]} onChange={(e) => setDelimiter(e.target.value)} variant="bordered" disallowEmptySelection>
                    {DELIMITERS.map((d) => <SelectItem key={d.key}>{d.label}</SelectItem>)}
                </Select>
                <Button calm startContent={<FiDownload />} onPress={() => download.mutate()} isLoading={download.isPending} isDisabled={download.isPending || Boolean(dateError)} className="h-14">Export CSV</Button>
            </div>
            <p className="text-xs text-[#8A7D70]">
                {hasRange ? `Periode ${dateFrom} s.d. ${dateTo} (WIB, berdasarkan waktu bayar).` : "Semua waktu. Isi tanggal untuk membatasi periode (maks 366 hari)."} Hanya order lunas yang dihitung.
            </p>

            {summary.isError ? (
                <ErrorState message={getErrorMessage(summary.error, "Gagal memuat ringkasan.")} onRetry={() => void summary.refetch()} />
            ) : !totals ? (
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <Stat label="Pendapatan bersih" value={formatRupiah(totals.net)} />
                        <Stat label="Pendapatan kotor" value={formatRupiah(totals.gross)} />
                        <Stat label="Potongan poin" value={formatRupiah(totals.pointsDiscount)} />
                        <Stat label="Tiket terjual" value={`${num(totals.ticketsSold)} (${num(totals.orders)} order)`} />
                    </div>
                    {totals.refundNeeded.orders > 0 && (
                        <p className="flex items-center gap-2 rounded-xl bg-warning-50 p-3 text-sm text-warning-700">
                            <FiAlertTriangle aria-hidden="true" />{num(totals.refundNeeded.orders)} order ({formatRupiah(totals.refundNeeded.net)}) dari acara yang dibatalkan perlu refund manual. Angka ini sudah termasuk di total di atas.
                        </p>
                    )}
                </>
            )}

            <Card calm className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold">Grafik pendapatan bersih</h2>
                    {!hasRange && (
                        <Tabs size="sm" aria-label="Periode grafik" selectedKey={period} onSelectionChange={(k) => setPeriod(String(k))}>
                            {PERIODS.map((p) => <Tab key={p.key} title={p.label} />)}
                        </Tabs>
                    )}
                </div>
                {summary.data ? (
                    <div className={`mt-4 h-64 ${summary.isPlaceholderData ? "opacity-50" : ""}`}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={summary.data.chart.series} margin={{ left: 0, right: 8, top: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9DDCF" />
                                <XAxis dataKey="key" tickFormatter={axisLabel} tick={{ fontSize: 11 }} interval="preserveStartEnd" minTickGap={12} />
                                <YAxis tickFormatter={shortRupiah} tick={{ fontSize: 11 }} width={56} />
                                <Tooltip labelFormatter={(k) => axisLabel(String(k))} formatter={(value: number) => [formatRupiah(value), "Bersih"]} />
                                <Bar dataKey="net" fill="#FB7221" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : !summary.isError && <Skeleton className="mt-4 h-64" />}
            </Card>

            <Card calm className="overflow-x-auto">
                <h2 className="p-4 pb-0 font-display text-lg font-bold">Per acara</h2>
                {events.isPending ? (
                    <div className="space-y-2 p-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
                ) : events.isError ? (
                    <ErrorState message={getErrorMessage(events.error, "Gagal memuat tabel.")} onRetry={() => void events.refetch()} />
                ) : rows.length === 0 ? (
                    <EmptyState title="Belum ada penjualan" description={hasRange ? "Tidak ada order lunas di periode ini." : undefined} />
                ) : (
                    <table className={`w-full min-w-[760px] text-left text-sm ${events.isPlaceholderData ? "opacity-60" : ""}`}>
                        <thead className="border-b border-ink/10 text-xs text-[#6F6256]">
                            <tr><th className="p-3">Acara</th><th className="text-right">Terjual</th><th className="text-right">Kotor</th><th className="text-right">Potongan poin</th><th className="text-right">Bersih</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                            {rows.map((r) => {
                                const badge = adminEventBadge({ status: r.eventStatus, salesClosed: false });
                                return (
                                    <tr key={r.eventId} className="cursor-pointer hover:bg-sand/40" onClick={() => setOpenRow(r)}>
                                        <td className="p-3">
                                            <button type="button" className="text-left font-medium hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" onClick={(e) => { e.stopPropagation(); setOpenRow(r); }}>{r.title}</button>
                                            {r.startAt && <span className="block text-xs text-[#8A7D70]">{formatEventDate(r.startAt, "WIB")}</span>}
                                        </td>
                                        <td className="text-right">{num(r.ticketsSold)}</td>
                                        <td className="text-right">{formatRupiah(r.gross)}</td>
                                        <td className="text-right">{formatRupiah(r.pointsDiscount)}</td>
                                        <td className="text-right font-semibold">{formatRupiah(r.net)}</td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap gap-1">
                                                {r.eventStatus === "unknown" ? <Badge tone="neutral">Terhapus</Badge> : <Badge tone={badge.tone}>{badge.label}</Badge>}
                                                {r.refundNeeded.orders > 0 && <Badge tone="danger">Refund manual</Badge>}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </Card>
            {totalPages > 1 && (
                <div className="flex justify-center"><Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls /></div>
            )}

            <Modal isOpen={Boolean(openRow)} onClose={() => setOpenRow(null)} placement="center" scrollBehavior="inside">
                <ModalContent>
                    <ModalHeader className="font-display">{openRow?.title}</ModalHeader>
                    <ModalBody>{openRow && <EventDetail row={openRow} params={range} />}</ModalBody>
                </ModalContent>
            </Modal>
        </div>
    );
};

export default Finance;
