import { Modal, ModalBody, ModalContent, ModalHeader } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/router";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { FiAlertTriangle, FiCalendar, FiMapPin, FiMaximize2 } from "react-icons/fi";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Skeleton from "@/components/ui/Skeleton";
import environment from "@/config/environment";
import useViewer from "@/hooks/useViewer";
import orderServices from "@/services/order.service";
import { IOrderTicket } from "@/types/Order";
import { getErrorMessage, getErrorStatus } from "@/utils/error";
import { formatDateTime, formatEventDateTime, formatRupiah } from "@/utils/format";

const TicketDetail = () => {
    const router = useRouter();
    const { viewerKey, isReady } = useViewer();
    const orderCode = typeof router.query.orderCode === "string" ? router.query.orderCode : "";
    // Key sama dengan halaman status pembayaran supaya data saling berbagi.
    const order = useQuery({
        queryKey: ["orders", viewerKey, "detail", orderCode],
        queryFn: async () => (await orderServices.detail(orderCode)).data.data,
        enabled: isReady && Boolean(orderCode),
    });
    const [zoomed, setZoomed] = useState<IOrderTicket | null>(null);

    // Order pending dikelola halaman status pembayaran.
    const status = order.data?.status;
    useEffect(() => {
        if (status === "pending") void router.replace(`/payment-status/${orderCode}`);
    }, [status, orderCode, router]);

    if (order.isError) {
        return getErrorStatus(order.error) === 404
            ? <EmptyState title="Pesanan tidak ditemukan" action={<Button as={Link} href="/tickets" variant="secondary">Tiket Saya</Button>} />
            : <ErrorState message={getErrorMessage(order.error, "Gagal memuat tiket.")} onRetry={() => void order.refetch()} />;
    }
    const data = order.data;
    if (!data || data.status === "pending") return <Skeleton className="mx-auto h-96 max-w-3xl" />;

    if (data.status !== "paid") {
        return (
            <EmptyState
                title={data.status === "expired" ? "Pesanan kedaluwarsa" : "Pembayaran gagal"}
                description="Pesanan ini tidak memiliki tiket."
                action={<Button as={Link} href={`/event/${data.eventId.slug}`} variant="secondary">Kembali ke acara</Button>}
            />
        );
    }

    const event = data.eventId;
    const cancelled = event.status === "cancelled";
    const typeName = (id: string) => data.items.find((item) => item.ticketTypeId === id)?.name ?? "Tiket";
    const tickets = data.tickets ?? [];

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <Link href="/tickets" className="text-sm font-semibold text-[#6F6256] hover:text-brand">← Tiket Saya</Link>
            <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">{event.title}</h1>
                <p className="mt-2 flex items-center gap-2 text-sm text-[#6F6256]"><FiCalendar aria-hidden="true" className="text-brand" />{formatEventDateTime(event.startAt, event.timezone)}</p>
                {event.cityId && <p className="flex items-center gap-2 text-sm text-[#6F6256]"><FiMapPin aria-hidden="true" className="text-brand" />{event.cityId.name}</p>}
            </div>

            {cancelled && (
                <div role="alert" className="rounded-2xl border-2 border-danger bg-danger-50 p-4 text-sm text-danger">
                    <p className="flex items-center gap-2 font-bold"><FiAlertTriangle aria-hidden="true" />Acara ini dibatalkan</p>
                    <p className="mt-1">
                        Tiket tidak bisa dipakai.{data.pointsUsed > 0 && " Poin yang kamu pakai dikembalikan."} Untuk pengembalian dana, hubungi admin
                        {environment.CONTACT_EMAIL ? <> di <a href={`mailto:${environment.CONTACT_EMAIL}`} className="font-semibold underline">{environment.CONTACT_EMAIL}</a></> : ""}
                        {" "}dengan menyebut kode pesanan <span className="font-semibold">{data.orderCode}</span>.
                    </p>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                {tickets.map((ticket, i) => {
                    const used = ticket.status === "used";
                    return (
                        <Card key={ticket._id} className="flex flex-col items-center p-5 text-center">
                            <div className="flex w-full items-center justify-between gap-2 text-left">
                                <p className="font-display font-bold">{typeName(ticket.ticketTypeId)} <span className="text-sm font-normal text-[#8A7D70]">#{i + 1}</span></p>
                                {cancelled ? <Badge tone="danger">Dibatalkan</Badge> : used ? <Badge tone="neutral">Sudah dipakai</Badge> : <Badge tone="brand">Belum dipakai</Badge>}
                            </div>
                            <button
                                type="button"
                                onClick={() => setZoomed(ticket)}
                                aria-label={`Perbesar QR tiket ${ticket.code}`}
                                disabled={cancelled}
                                className={`group relative mt-4 rounded-xl border-2 border-ink bg-white p-3 ${used || cancelled ? "opacity-40" : ""}`}
                            >
                                <QRCodeSVG value={ticket.code} size={168} level="M" marginSize={1} />
                                {!cancelled && <FiMaximize2 aria-hidden="true" className="absolute bottom-1 right-1 text-sm text-[#8A7D70]" />}
                            </button>
                            <p className="mt-3 font-mono text-sm tracking-wider">{ticket.code}</p>
                            {used && ticket.usedAt && <p className="text-xs text-[#8A7D70]">Dipakai {formatDateTime(ticket.usedAt)}</p>}
                        </Card>
                    );
                })}
            </div>

            <Card className="space-y-2 p-5 text-sm">
                <h2 className="font-display text-lg font-bold">Ringkasan pesanan</h2>
                {data.items.map((item) => (
                    <p key={item.ticketTypeId} className="flex justify-between gap-3"><span>{item.qty} × {item.name}</span><span>{formatRupiah(item.price * item.qty)}</span></p>
                ))}
                {data.discount > 0 && <p className="flex justify-between gap-3 text-[#6F6256]"><span>Potongan {data.pointsUsed} poin</span><span>−{formatRupiah(data.discount)}</span></p>}
                <p className="flex justify-between gap-3 border-t border-dashed border-ink/20 pt-2 font-semibold"><span>Total</span><span>{formatRupiah(data.total)}</span></p>
                <p className="text-xs text-[#8A7D70]">Kode pesanan {data.orderCode}{data.paidAt ? ` · dibayar ${formatDateTime(data.paidAt)}` : ""}</p>
            </Card>

            <Modal isOpen={Boolean(zoomed)} onOpenChange={(open) => !open && setZoomed(null)} placement="center" size="sm">
                <ModalContent>
                    <ModalHeader className="font-display">{zoomed ? typeName(zoomed.ticketTypeId) : ""}</ModalHeader>
                    <ModalBody className="items-center pb-6">
                        {zoomed && (
                            <>
                                <div className="rounded-xl bg-white p-3">
                                    <QRCodeSVG value={zoomed.code} size={280} level="M" marginSize={2} className="h-auto w-full max-w-[280px]" />
                                </div>
                                <p className="font-mono tracking-wider">{zoomed.code}</p>
                                <p className="text-xs text-[#6F6256]">Naikkan kecerahan layar saat dipindai.</p>
                            </>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </div>
    );
};

export default TicketDetail;
