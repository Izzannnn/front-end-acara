import { useRouter } from "next/router";
import { useState } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import useViewer from "@/hooks/useViewer";
import { IEventDetail, ITicketType } from "@/types/Event";
import { cn } from "@/utils/cn";
import { MAX_TICKETS_PER_ORDER, encodeCheckoutItems, ticketQtyLimit } from "@/utils/event";
import { formatDateTime, formatRupiah } from "@/utils/format";

interface PropTypes {
    event: IEventDetail;
    disabledReason: string | null;
}

const typeStatus = (type: ITicketType): { label: string; tone: "danger" | "warning" | "neutral" } | null => {
    if (type.soldOut) return { label: "Sold Out", tone: "danger" };
    if (type.saleNotStarted) return { label: type.saleStartAt ? `Dibuka ${formatDateTime(type.saleStartAt)}` : "Belum dibuka", tone: "neutral" };
    if (type.saleEnded) return { label: "Penjualan berakhir", tone: "neutral" };
    if (type.almostSold) return { label: "Segera Habis", tone: "warning" };
    return null;
};

const TicketSelector = (props: PropTypes) => {
    const { event, disabledReason } = props;
    const router = useRouter();
    const { isAdmin } = useViewer();
    const [selection, setSelection] = useState<Record<string, number>>({});
    const total = Object.values(selection).reduce((sum, qty) => sum + qty, 0);
    const subtotal = event.ticketTypes.reduce((sum, t) => sum + t.price * (selection[t._id] ?? 0), 0);

    const change = (type: ITicketType, delta: number) => {
        const current = selection[type._id] ?? 0;
        const limit = ticketQtyLimit(type, total - current);
        const next = Math.min(Math.max(current + delta, 0), limit);
        setSelection({ ...selection, [type._id]: next });
    };

    const goCheckout = () => {
        // /checkout wajib login: middleware mengarahkan ke login lalu kembali ke URL ini.
        void router.push({ pathname: "/checkout", query: { event: event.slug, items: encodeCheckoutItems(selection) } });
    };

    if (event.ticketTypes.length === 0) {
        return <p className="py-6 text-sm text-[#6F6256]">Jenis tiket belum tersedia.</p>;
    }

    return (
        <div className="space-y-3">
            {event.ticketTypes.map((type) => {
                const qty = selection[type._id] ?? 0;
                const limit = ticketQtyLimit(type, total - qty);
                const status = typeStatus(type);
                const canSelect = !disabledReason && type.onSale && !isAdmin;
                return (
                    <div key={type._id} className={cn("rounded-2xl border-2 border-ink/15 bg-white p-4", !type.onSale && "opacity-70")}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="font-display text-lg font-bold">{type.name}</p>
                                <p className="font-display font-bold text-brand">{type.price === 0 ? "Gratis" : formatRupiah(type.price)}</p>
                                {type.description && <p className="mt-1 whitespace-pre-line text-sm text-[#6F6256]">{type.description}</p>}
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6F6256]">
                                    {status && <Badge tone={status.tone}>{status.label}</Badge>}
                                    {!type.soldOut && <span>Sisa {type.available}</span>}
                                    {type.maxPerOrder !== null && <span>· Maks {type.maxPerOrder}/transaksi</span>}
                                </div>
                            </div>
                            {canSelect && (
                                <div className="flex items-center gap-2" role="group" aria-label={`Jumlah ${type.name}`}>
                                    <button
                                        type="button"
                                        onClick={() => change(type, -1)}
                                        disabled={qty === 0}
                                        aria-label={`Kurangi ${type.name}`}
                                        className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-white disabled:opacity-30"
                                    >
                                        <FiMinus aria-hidden="true" />
                                    </button>
                                    <span className="w-6 text-center font-display text-lg font-bold" aria-live="polite">{qty}</span>
                                    <button
                                        type="button"
                                        onClick={() => change(type, 1)}
                                        disabled={qty >= limit}
                                        aria-label={`Tambah ${type.name}`}
                                        className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-brand disabled:opacity-30"
                                    >
                                        <FiPlus aria-hidden="true" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            {isAdmin ? (
                <p className="text-sm text-[#6F6256]">Akun admin tidak bisa membeli tiket.</p>
            ) : disabledReason ? (
                <p className="text-sm font-semibold text-[#6F6256]">{disabledReason}</p>
            ) : (
                <div className="flex flex-col gap-3 rounded-2xl border-2 border-ink bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-[#6F6256]">
                            {total} tiket dipilih · maks {MAX_TICKETS_PER_ORDER} per transaksi
                        </p>
                        <p className="font-display text-xl font-bold">{formatRupiah(subtotal)}</p>
                    </div>
                    <Button onPress={goCheckout} isDisabled={total === 0}>
                        Lanjut ke checkout
                    </Button>
                </div>
            )}
        </div>
    );
};

export default TicketSelector;
