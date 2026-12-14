import { BadgeTone } from "@/utils/event";

interface IStatusInput {
    status: string;
    salesClosed: boolean;
    labels?: { ended?: boolean; soldOut?: boolean };
}

// Label status untuk admin: status dokumen dulu, lalu keadaan penjualan.
export const adminEventBadge = (e: IStatusInput): { label: string; tone: BadgeTone } => {
    if (e.status === "cancelled") return { label: "Dibatalkan", tone: "danger" };
    if (e.status === "draft") return { label: "Draft", tone: "neutral" };
    if (e.labels?.ended) return { label: "Selesai", tone: "neutral" };
    if (e.labels?.soldOut) return { label: "Sold out", tone: "warning" };
    if (e.salesClosed) return { label: "Penjualan ditutup", tone: "warning" };
    return { label: "Published", tone: "brand" };
};
