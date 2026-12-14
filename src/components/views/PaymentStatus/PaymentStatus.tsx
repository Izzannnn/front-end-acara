import Link from "next/link";
import { FiAlertTriangle, FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import useCountdown from "@/hooks/useCountdown";
import { IOrder } from "@/types/Order";
import { getErrorMessage, getErrorStatus } from "@/utils/error";
import { formatDateTime, formatEventDateTime, formatRupiah } from "@/utils/format";
import { formatCountdown } from "@/utils/order";
import usePaymentStatus from "./usePaymentStatus";

const Summary = ({ order }: { order: IOrder }) => (
    <div className="mt-5 space-y-2 border-t border-dashed border-ink/20 pt-4 text-sm">
        <p className="font-display text-lg font-bold">{order.eventId.title}</p>
        <p className="text-[#6F6256]">{formatEventDateTime(order.eventId.startAt, order.eventId.timezone)}</p>
        <ul className="space-y-1">
            {order.items.map((item) => (
                <li key={item.ticketTypeId} className="flex justify-between gap-3">
                    <span>{item.qty} × {item.name}</span>
                    <span>{formatRupiah(item.price * item.qty)}</span>
                </li>
            ))}
        </ul>
        {order.discount > 0 && (
            <p className="flex justify-between gap-3 text-[#6F6256]"><span>Potongan {order.pointsUsed} poin</span><span>−{formatRupiah(order.discount)}</span></p>
        )}
        <p className="flex justify-between gap-3 font-semibold"><span>Total</span><span>{formatRupiah(order.total)}</span></p>
        <p className="text-xs text-[#8A7D70]">Kode pesanan: {order.orderCode}</p>
    </div>
);

const PendingPanel = (props: { order: IOrder; isPaying: boolean; isChecking: boolean; onPay: () => void; onRecheck: () => void }) => {
    const { order, isPaying, isChecking, onPay, onRecheck } = props;
    const seconds = useCountdown(order.expiredAt);
    const timeUp = seconds === 0;
    return (
        <>
            <FiClock aria-hidden="true" className="text-5xl text-brand" />
            <h1 className="mt-3 font-display text-2xl font-extrabold">{timeUp ? "Waktu pembayaran habis" : "Menunggu pembayaran"}</h1>
            {timeUp ? (
                <p className="mt-2 text-sm text-[#6F6256]">Bila kamu sudah membayar, status akan diperbarui sebentar lagi. Bila belum, pesanan dibatalkan otomatis.</p>
            ) : (
                <>
                    <p className="mt-2 text-sm text-[#6F6256]">Selesaikan sebelum {formatDateTime(order.expiredAt)}</p>
                    <p className="mt-3 font-display text-4xl font-extrabold tabular-nums" aria-live="off" aria-label={`Sisa waktu ${formatCountdown(seconds)}`}>{formatCountdown(seconds)}</p>
                </>
            )}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                {!timeUp && <Button onPress={onPay} isLoading={isPaying} isDisabled={isPaying || isChecking}>Bayar Sekarang</Button>}
                <Button variant="secondary" onPress={onRecheck} isLoading={isChecking} isDisabled={isPaying || isChecking}>Cek status</Button>
            </div>
        </>
    );
};

const PaymentStatus = () => {
    const p = usePaymentStatus();
    const order = p.order.data;

    if (p.order.isError) {
        return getErrorStatus(p.order.error) === 404
            ? <EmptyState title="Pesanan tidak ditemukan" action={<Button as={Link} href="/home" variant="secondary">Cari Event</Button>} />
            : <ErrorState message={getErrorMessage(p.order.error, "Gagal memuat pesanan.")} onRetry={() => void p.order.refetch()} />;
    }
    if (!order) return <Skeleton className="mx-auto h-96 max-w-lg" />;

    return (
        <Card className="mx-auto max-w-lg p-6 text-center">
            <div aria-live="polite">
                {order.status === "paid" ? (
                    <>
                        <FiCheckCircle aria-hidden="true" className="mx-auto text-5xl text-success" />
                        <h1 className="mt-3 font-display text-2xl font-extrabold">Pembayaran berhasil</h1>
                        <p className="mt-2 text-sm text-[#6F6256]">
                            E-ticket sudah tersedia di Tiket Saya.
                            {order.pointsEarned > 0 && ` Kamu mendapat ${order.pointsEarned} poin.`}
                        </p>
                        <Button as={Link} href={`/tickets/${order.orderCode}`} className="mt-5">Lihat Tiket</Button>
                    </>
                ) : order.status === "pending" ? (
                    <div className="flex flex-col items-center">
                        <PendingPanel order={order} isPaying={p.isPaying} isChecking={p.isChecking} onPay={p.pay} onRecheck={p.recheck} />
                    </div>
                ) : (
                    <>
                        {order.status === "expired"
                            ? <FiAlertTriangle aria-hidden="true" className="mx-auto text-5xl text-warning" />
                            : <FiXCircle aria-hidden="true" className="mx-auto text-5xl text-danger" />}
                        <h1 className="mt-3 font-display text-2xl font-extrabold">
                            {order.status === "expired" ? "Pesanan kedaluwarsa" : "Pembayaran gagal"}
                        </h1>
                        <p className="mt-2 text-sm text-[#6F6256]">
                            {order.failureReason === "event_cancelled"
                                ? "Acara dibatalkan sehingga pesanan ini dibatalkan."
                                : "Kuota tiket sudah dilepas. Poin yang dipakai dikembalikan. Silakan pesan ulang bila masih tersedia."}
                        </p>
                        <Button as={Link} href={`/event/${order.eventId.slug}`} variant="secondary" className="mt-5">Kembali ke acara</Button>
                    </>
                )}
                {p.payError && <p role="alert" className="mt-4 rounded-xl bg-danger-50 p-3 text-sm font-medium text-danger">{p.payError}</p>}
            </div>
            <div className="text-left"><Summary order={order} /></div>
        </Card>
    );
};

export default PaymentStatus;
