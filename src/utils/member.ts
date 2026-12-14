import { safeCallbackUrl } from "./redirect.ts";

// Sama dengan backend (helpers.ts): spasi/strip dibuang, 08... atau +628..., 10-15 digit.
export const normalizePhone = (phone: string): string => phone.replace(/[\s-]/g, "");
export const isValidPhone = (phone: string): boolean => {
    const digits = phone.replace(/^\+/, "");
    return /^(\+62|0)8\d+$/.test(phone) && digits.length >= 10 && digits.length <= 15;
};

// Sama dengan backend upload.middleware: JPG/PNG/WEBP, maks 4 MB.
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const AVATAR_MAX_BYTES = 4 * 1024 * 1024;
export const avatarFileError = (file: { type: string; size: number }): string => {
    if (!AVATAR_TYPES.includes(file.type)) return "Format foto harus JPG, PNG, atau WEBP.";
    if (file.size > AVATAR_MAX_BYTES) return "Ukuran foto maksimal 4 MB.";
    return "";
};

interface INotificationTarget {
    type: string;
    link?: string;
    refType: "order" | "event" | null;
    orderCode: string | null;
    eventSlug: string | null;
}

// Tujuan klik notifikasi: link dari backend bila path internal aman, selain itu dari refType.
export const notificationHref = (n: INotificationTarget): string => {
    const fromLink = n.link ? safeCallbackUrl(n.link, "") : "";
    if (fromLink) return fromLink;
    if (n.refType === "order" && n.orderCode) {
        const code = encodeURIComponent(n.orderCode);
        return n.type === "order_created" ? `/payment-status/${code}` : `/tickets/${code}`;
    }
    if (n.refType === "event" && n.eventSlug) return `/event/${encodeURIComponent(n.eventSlug)}`;
    return "/notifications";
};
