import { Tab, Tabs } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { BsQrCodeScan } from "react-icons/bs";
import { FiAlertTriangle, FiList, FiPlus } from "react-icons/fi";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime, formatEventDate, formatRupiah } from "@/utils/format";

const PERIODS = [
    { key: "7d", label: "7 hari" },
    { key: "30d", label: "30 hari" },
    { key: "monthly", label: "Bulanan" },
];
const ORDER_STATUS: Record<string, { label: string; tone: "brand" | "warning" | "danger" | "neutral" }> = {
    paid: { label: "Lunas", tone: "brand" },
    pending: { label: "Pending", tone: "warning" },
    expired: { label: "Kedaluwarsa", tone: "neutral" },
    failed: { label: "Gagal", tone: "danger" },
};
const num = (n: number) => n.toLocaleString("id-ID");
const shortRupiah = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} M` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n));
// key: "YYYY-MM-DD" (harian) atau "YYYY-MM" (bulanan), WIB dari backend.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const axisLabel = (key: string) => {
    const [y, m, d] = key.split("-");
    return d ? `${Number(d)} ${MONTHS[Number(m) - 1]}` : `${MONTHS[Number(m) - 1]} ${y.slice(2)}`;
};

const Stat = ({ label, value, warn }: { label: string; value: string; warn?: boolean }) => (
    <Card calm className={`p-4 ${warn ? "border-warning bg-warning-50" : ""}`}>
        <p className="text-xs font-medium text-[#6F6256]">{label}</p>
        <p className="mt-1 font-display text-2xl font-bold">{value}</p>
    </Card>
);

const Dashboard = () => {
    const { isReady } = useViewer();
    const [period, setPeriod] = useState("7d");
    const dashboard = useQuery({
        queryKey: ["admin", "dashboard", period],
        queryFn: async () => (await adminServices.dashboard(period)).data.data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });

    if (dashboard.isError) return <ErrorState message={getErrorMessage(dashboard.error, "Gagal memuat dashboard.")} onRetry={() => void dashboard.refetch()} />;
    const data = dashboard.data;
    if (!data) {
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-20" />)}</div>
                <Skeleton className="h-72" />
            </div>
        );
    }
    const { cards } = data;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
                <Button calm as={Link} href="/admin/events/create" startContent={<FiPlus />}>Buat Acara</Button>
                <Button calm variant="secondary" as={Link} href="/admin/scan" startContent={<BsQrCodeScan />}>Scan QR</Button>
                <Button calm variant="secondary" as={Link} href="/admin/transactions" startContent={<FiList />}>Transaksi</Button>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="Acara aktif" value={`${num(cards.activeEvents)} / ${num(cards.totalEvents)}`} />
                <Stat label="Tiket terjual" value={num(cards.ticketsSold)} />
                <Stat label="Pendapatan bersih" value={formatRupiah(cards.revenue)} />
                <Stat label="Member" value={num(cards.totalMembers)} />
                <Stat label="Order pending" value={num(cards.pendingOrders)} />
                <Stat label="Pembayaran telat" value={num(cards.lateSettlements)} warn={cards.lateSettlements > 0} />
                <Stat label="Perlu refund manual" value={num(cards.refundNeeded)} warn={cards.refundNeeded > 0} />
            </div>
            {cards.lateSettlements > 0 && (
                <p className="flex items-center gap-2 rounded-xl bg-warning-50 p-3 text-sm text-warning-700">
                    <FiAlertTriangle aria-hidden="true" />Ada pembayaran yang masuk setelah order kedaluwarsa (tanpa tiket). Cek di menu Transaksi dan tangani manual.
                </p>
            )}

            <Card calm className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold">Pendapatan bersih</h2>
                    <Tabs size="sm" aria-label="Periode grafik" selectedKey={period} onSelectionChange={(k) => setPeriod(String(k))}>
                        {PERIODS.map((p) => <Tab key={p.key} title={p.label} />)}
                    </Tabs>
                </div>
                <div className={`mt-4 h-64 ${dashboard.isPlaceholderData ? "opacity-50" : ""}`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.chart.series} margin={{ left: 0, right: 8, top: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9DDCF" />
                            <XAxis dataKey="key" tickFormatter={axisLabel} tick={{ fontSize: 11 }} interval="preserveStartEnd" minTickGap={12} />
                            <YAxis tickFormatter={shortRupiah} tick={{ fontSize: 11 }} width={56} />
                            <Tooltip
                                labelFormatter={(k) => axisLabel(String(k))}
                                formatter={(value: number, name: string) => [name === "net" ? formatRupiah(value) : num(value), name === "net" ? "Bersih" : "Order"]}
                            />
                            <Bar dataKey="net" fill="#FB7221" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <p className="sr-only">
                    Total bersih periode ini {formatRupiah(data.chart.series.reduce((s, r) => s + r.net, 0))} dari {num(data.chart.series.reduce((s, r) => s + r.orders, 0))} order.
                </p>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card calm className="p-4">
                    <h2 className="font-display text-lg font-bold">Top 5 acara</h2>
                    {data.topEvents.length === 0 ? <p className="mt-3 text-sm text-[#6F6256]">Belum ada tiket terjual.</p> : (
                        <ol className="mt-2 divide-y divide-ink/10 text-sm">
                            {data.topEvents.map((e, i) => (
                                <li key={e._id} className="flex items-center justify-between gap-3 py-2">
                                    <Link href={`/admin/events/${e._id}`} className="min-w-0 truncate hover:text-brand">{i + 1}. {e.title}</Link>
                                    <span className="shrink-0 font-semibold">{num(e.totalSold)} tiket</span>
                                </li>
                            ))}
                        </ol>
                    )}
                </Card>
                <Card calm className="p-4">
                    <h2 className="font-display text-lg font-bold">Transaksi terbaru</h2>
                    {data.recentOrders.length === 0 ? <p className="mt-3 text-sm text-[#6F6256]">Belum ada transaksi.</p> : (
                        <ul className="mt-2 divide-y divide-ink/10 text-sm">
                            {data.recentOrders.map((o) => (
                                <li key={o._id} className="flex items-center justify-between gap-3 py-2">
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{o.userId?.fullname ?? "-"} · {o.eventId?.title ?? "-"}</p>
                                        <p className="text-xs text-[#8A7D70]">{o.orderCode} · {formatDateTime(o.createdAt)}</p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="font-semibold">{formatRupiah(o.total)}</p>
                                        <Badge tone={ORDER_STATUS[o.status]?.tone ?? "neutral"}>{ORDER_STATUS[o.status]?.label ?? o.status}</Badge>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card calm className="p-4">
                <h2 className="font-display text-lg font-bold">Kuota menipis</h2>
                {data.lowQuota.length === 0 ? <p className="mt-3 text-sm text-[#6F6256]">Tidak ada jenis tiket yang hampir habis.</p> : (
                    <div className="mt-2 overflow-x-auto">
                        <table className="w-full min-w-[480px] text-left text-sm">
                            <thead className="text-xs text-[#6F6256]"><tr><th className="py-2">Acara</th><th>Jenis tiket</th><th className="text-right">Sisa / kuota</th></tr></thead>
                            <tbody className="divide-y divide-ink/10">
                                {data.lowQuota.map((t) => (
                                    <tr key={t.ticketTypeId}>
                                        <td className="py-2"><Link href={`/admin/events/${t.event._id}`} className="hover:text-brand">{t.event.title}</Link><span className="block text-xs text-[#8A7D70]">{formatEventDate(t.event.startAt, "WIB")}</span></td>
                                        <td>{t.name}</td>
                                        <td className="text-right font-semibold text-warning-700">{num(t.available)} / {num(t.quota)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Dashboard;
