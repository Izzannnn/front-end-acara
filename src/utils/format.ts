import dayjs from "dayjs";
import "dayjs/locale/id.js";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("id");

export const EVENT_TIMEZONES = { WIB: "Asia/Jakarta", WITA: "Asia/Makassar", WIT: "Asia/Jayapura" } as const;
export type EventTimezone = keyof typeof EVENT_TIMEZONES;

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export const formatRupiah = (value: number): string => rupiah.format(value);

const toZone = (value: string | Date, tz: string) =>
    dayjs(value).tz(EVENT_TIMEZONES[tz as EventTimezone] ?? EVENT_TIMEZONES.WIB);

// Waktu acara selalu ditampilkan di zona acara, bukan zona browser. Contoh: "Sab, 20 Des 2026 · 19.00 WIB".
export const formatEventDateTime = (value: string | Date, tz: string): string =>
    `${toZone(value, tz).format("ddd, D MMM YYYY · HH.mm")} ${tz in EVENT_TIMEZONES ? tz : "WIB"}`;

export const formatEventDate = (value: string | Date, tz: string): string =>
    toZone(value, tz).format("D MMM YYYY");

// Waktu umum (riwayat, notifikasi) di zona WIB.
export const formatDateTime = (value: string | Date): string =>
    `${toZone(value, "WIB").format("D MMM YYYY, HH.mm")} WIB`;

// Input tanggal (YYYY-MM-DD, kalender WIB) ke batas ISO untuk filter dateFrom/dateTo backend (berdasarkan startAt).
export const dateInputToIso = (value: string, edge: "start" | "end"): string | undefined => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const day = dayjs.tz(value, EVENT_TIMEZONES.WIB);
    return (edge === "start" ? day.startOf("day") : day.endOf("day")).toISOString();
};

const zoneName = (tz: string) => EVENT_TIMEZONES[(tz in EVENT_TIMEZONES ? tz : "WIB") as EventTimezone];

// Input datetime-local ("YYYY-MM-DDTHH:mm") dibaca di zona acara -> ISO UTC. Kosong/tidak valid -> null.
export const zonedInputToIso = (value: string, tz: string): string | null => {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
    const parsed = dayjs.tz(value, "YYYY-MM-DDTHH:mm", zoneName(tz));
    return parsed.isValid() ? parsed.toISOString() : null;
};

// ISO -> nilai datetime-local di zona acara (untuk mengisi form edit).
export const isoToZonedInput = (value: string | null | undefined, tz: string): string =>
    value ? dayjs(value).tz(zoneName(tz)).format("YYYY-MM-DDTHH:mm") : "";
