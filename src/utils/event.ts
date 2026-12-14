// Label acara dari backend (eventLabels di backend utils/event-status.ts).
export interface IEventLabels {
    soldOut: boolean;
    almostSold: boolean;
    salesClosed: boolean;
    ended: boolean;
    cancelled: boolean;
}

export type BadgeTone = "danger" | "warning" | "neutral" | "brand";

// Satu badge paling penting per acara, urutan prioritas sesuai PROMPT-WEB W2.
export const eventStatusBadge = (labels?: Partial<IEventLabels> | null): { label: string; tone: BadgeTone } | null => {
    if (!labels) return null;
    if (labels.cancelled) return { label: "Dibatalkan", tone: "danger" };
    if (labels.ended) return { label: "Selesai", tone: "neutral" };
    if (labels.soldOut) return { label: "Sold Out", tone: "danger" };
    if (labels.salesClosed) return { label: "Penjualan Ditutup", tone: "neutral" };
    if (labels.almostSold) return { label: "Segera Habis", tone: "warning" };
    return null;
};

// Batas global per transaksi (pengaturan Admin, default 5). Tidak dikirim API publik, jadi ini hanya batas
// tampilan; backend tetap yang menentukan dan pesannya ditampilkan bila berbeda.
export const MAX_TICKETS_PER_ORDER = 5;

interface ITicketLimitInput {
    maxPerOrder: number | null;
    available: number;
    onSale: boolean;
}

// Jumlah maksimal yang boleh dipilih untuk satu jenis tiket, dengan memperhitungkan pilihan jenis lain.
export const ticketQtyLimit = (type: ITicketLimitInput, otherSelected: number): number => {
    if (!type.onSale) return 0;
    const perType = Math.min(type.maxPerOrder ?? MAX_TICKETS_PER_ORDER, MAX_TICKETS_PER_ORDER, type.available);
    return Math.max(0, Math.min(perType, MAX_TICKETS_PER_ORDER - otherSelected));
};

// Alasan tombol Beli nonaktif, urutan sama dengan badge.
export const buyDisabledReason = (labels: Partial<IEventLabels>, canBuy: boolean): string | null => {
    if (canBuy) return null;
    if (labels.cancelled) return "Acara dibatalkan.";
    if (labels.ended) return "Acara sudah selesai.";
    if (labels.soldOut) return "Tiket sudah habis.";
    if (labels.salesClosed) return "Penjualan tiket ditutup.";
    return "Tiket belum tersedia untuk dibeli saat ini.";
};

// Pilihan tiket ke checkout lewat URL: items=<idTipe>:<jumlah>,... (bertahan saat refresh dan redirect login).
export const encodeCheckoutItems = (selection: Record<string, number>): string =>
    Object.entries(selection)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => `${id}:${qty}`)
        .join(",");

export const decodeCheckoutItems = (value: unknown): { ticketTypeId: string; qty: number }[] => {
    if (typeof value !== "string") return [];
    return value
        .split(",")
        .map((part) => part.split(":"))
        .filter(([id, qty]) => /^[a-f0-9]{24}$/i.test(id ?? "") && /^\d+$/.test(qty ?? "") && Number(qty) > 0)
        .map(([id, qty]) => ({ ticketTypeId: id, qty: Number(qty) }));
};
