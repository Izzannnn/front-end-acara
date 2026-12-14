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
