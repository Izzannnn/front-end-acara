import { Pagination } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import orderServices from "@/services/order.service";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime, formatRupiah } from "@/utils/format";

const LIMIT = 10;
const TYPE_LABEL = { earn: "Didapat", redeem: "Dipakai", refund: "Dikembalikan" } as const;
const num = (n: number) => n.toLocaleString("id-ID");

const Rewards = () => {
    const { viewerKey, isReady } = useViewer();
    const [page, setPage] = useState(1);
    const points = useQuery({
        queryKey: ["points", viewerKey, "history", page],
        queryFn: async () => (await orderServices.pointsHistory(page, LIMIT)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });

    if (points.isError) return <ErrorState message={getErrorMessage(points.error, "Gagal memuat poin.")} onRetry={() => void points.refetch()} />;
    if (!points.data) return <div className="mx-auto max-w-3xl space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;

    const { balance, valueRupiah, rules, history } = points.data.data;
    const totalPages = points.data.pagination.totalPages;

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">Rewards</h1>

            <Card className="bg-brand p-6">
                <p className="text-sm font-semibold">Saldo poin</p>
                <p className="mt-1 font-display text-4xl font-extrabold">{num(balance)}</p>
                <p className="mt-1 text-sm">Senilai {formatRupiah(valueRupiah)}</p>
                <Button as={Link} href="/home" variant="secondary" className="mt-4">Cari Event</Button>
            </Card>

            <Card className="p-5">
                <h2 className="font-display text-lg font-bold">Cara kerja poin</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#5C5045]">
                    <li>Setiap {formatRupiah(rules.rupiahPerPointEarned)} yang kamu bayar mendapat 1 poin. Poin masuk setelah pembayaran berhasil.</li>
                    <li>1 poin bernilai {formatRupiah(rules.pointValueRupiah)} saat dipakai di checkout.</li>
                    <li>Potongan dari poin maksimal {rules.maxPointsRedeemPercent}% dari subtotal pesanan.</li>
                    <li>Bila acara dibatalkan, poin yang dipakai dikembalikan.</li>
                </ul>
            </Card>

            <Card className="p-5">
                <h2 className="font-display text-lg font-bold">Riwayat poin</h2>
                {history.length === 0 ? (
                    <EmptyState title="Belum ada riwayat poin" description="Beli tiket untuk mulai mengumpulkan poin." className="py-8" />
                ) : (
                    <ul className="mt-2 divide-y divide-dashed divide-ink/20">
                        {history.map((log) => {
                            const plus = log.type !== "redeem";
                            return (
                                <li key={log._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <Badge tone={log.type === "redeem" ? "neutral" : log.type === "refund" ? "warning" : "brand"}>{TYPE_LABEL[log.type]}</Badge>
                                            {log.orderCode && <Link href={`/tickets/${log.orderCode}`} className="truncate text-xs text-[#6F6256] hover:text-brand">{log.orderCode}</Link>}
                                        </div>
                                        {log.note && <p className="mt-1 text-[#5C5045]">{log.note}</p>}
                                        <p className="text-xs text-[#8A7D70]">{formatDateTime(log.createdAt)}</p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className={`font-bold ${plus ? "text-success-700" : "text-danger"}`}>{plus ? "+" : "−"}{num(log.amount)}</p>
                                        <p className="text-xs text-[#8A7D70]">Saldo {num(log.balanceAfter)}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
                {totalPages > 1 && (
                    <div className="mt-4 flex justify-center">
                        <Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls classNames={{ cursor: "border-2 border-ink bg-brand font-bold text-ink" }} />
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Rewards;
