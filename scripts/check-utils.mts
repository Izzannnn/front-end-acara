// Self-check util tanpa framework tes. Jalankan: npm run check (Node >= 22.18, type stripping bawaan).
import assert from "node:assert/strict";
import { safeCallbackUrl, homeForRole } from "../src/utils/redirect.ts";
import { toLoginErrorCode, jwtExpiresAt, isAccessTokenExpired } from "../src/utils/auth-errors.ts";
import { eventStatusBadge, ticketQtyLimit, buyDisabledReason, encodeCheckoutItems, decodeCheckoutItems } from "../src/utils/event.ts";
import { maxRedeemablePoints, priceOrder, secondsLeft, formatCountdown } from "../src/utils/order.ts";
import { isValidPhone, normalizePhone, avatarFileError, notificationHref } from "../src/utils/member.ts";
import { rangeError, rangeParams } from "../src/utils/admin.ts";
import { isCloudinaryUrl } from "../src/utils/image.ts";
import { formatRupiah, formatEventDateTime, dateInputToIso, zonedInputToIso, isoToZonedInput } from "../src/utils/format.ts";

// callbackUrl: contoh jahat harus jatuh ke /home
const evil = [
    "https://evil.com",
    "//evil.com",
    "///evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "/%2F%2Fevil.com",
    "%2F%2Fevil.com",
    "javascript:alert(1)",
    "/%5Cevil.com",
    "/\tevil",
    "http:/evil.com",
    "%E0%A4%A",
    "/auth/login?callbackUrl=/tickets",
    "",
    undefined,
    ["/tickets"],
];
for (const value of evil) assert.equal(safeCallbackUrl(value), "/home", `harus ditolak: ${JSON.stringify(value)}`);

assert.equal(safeCallbackUrl("/tickets"), "/tickets");
assert.equal(safeCallbackUrl("/event/konser-a?tab=tiket#x"), "/event/konser-a?tab=tiket#x");
assert.equal(safeCallbackUrl(encodeURIComponent("/checkout?event=a")), "/checkout?event=a");
assert.equal(homeForRole("admin", "/tickets"), "/admin/dashboard");
assert.equal(homeForRole("member", "//evil.com"), "/home");
assert.equal(homeForRole("member", "/wishlist"), "/wishlist");

// error login
assert.equal(toLoginErrorCode(401, "user not found"), "INVALID_CREDENTIALS");
assert.equal(toLoginErrorCode(403, "Akun belum diaktivasi, silakan cek email"), "NOT_ACTIVATED");
assert.equal(toLoginErrorCode(403, "Akun dinonaktifkan"), "DISABLED");
assert.equal(toLoginErrorCode(429, "Terlalu banyak percobaan"), "Terlalu banyak percobaan");

// exp JWT
const payload = Buffer.from(JSON.stringify({ id: "x", exp: 2_000_000_000 })).toString("base64url");
assert.equal(jwtExpiresAt(`h.${payload}.s`), 2_000_000_000_000);
assert.equal(jwtExpiresAt("rusak"), undefined);
assert.equal(isAccessTokenExpired(undefined), false);
assert.equal(isAccessTokenExpired(1000, 999), false);
assert.equal(isAccessTokenExpired(1000, 1000), true);

// label acara
assert.equal(eventStatusBadge({ cancelled: true, soldOut: true })?.label, "Dibatalkan");
assert.equal(eventStatusBadge({ ended: true, soldOut: true })?.label, "Selesai");
assert.equal(eventStatusBadge({ soldOut: true, salesClosed: true })?.label, "Sold Out");
assert.equal(eventStatusBadge({ almostSold: true })?.label, "Segera Habis");
assert.equal(eventStatusBadge({}), null);

// format
assert.equal(formatRupiah(150000).replace(/\s/g, " "), "Rp 150.000");
assert.equal(formatEventDateTime("2026-12-20T12:00:00Z", "WIB"), "Min, 20 Des 2026 · 19.00 WIB");
assert.equal(formatEventDateTime("2026-12-20T12:00:00Z", "WITA"), "Min, 20 Des 2026 · 20.00 WITA");
assert.equal(formatEventDateTime("2026-12-20T16:30:00Z", "WIT"), "Sen, 21 Des 2026 · 01.30 WIT");

// batas jumlah tiket
assert.equal(ticketQtyLimit({ maxPerOrder: null, available: 100, onSale: true }, 0), 5);
assert.equal(ticketQtyLimit({ maxPerOrder: 2, available: 100, onSale: true }, 0), 2);
assert.equal(ticketQtyLimit({ maxPerOrder: null, available: 3, onSale: true }, 0), 3);
assert.equal(ticketQtyLimit({ maxPerOrder: null, available: 100, onSale: true }, 4), 1);
assert.equal(ticketQtyLimit({ maxPerOrder: 2, available: 100, onSale: true }, 5), 0);
assert.equal(ticketQtyLimit({ maxPerOrder: null, available: 100, onSale: false }, 0), 0);
assert.equal(buyDisabledReason({ cancelled: true }, false), "Acara dibatalkan.");
assert.equal(buyDisabledReason({}, true), null);

// pilihan checkout di URL
const A = "6b157c59b548d4f29f20bd19", B = "6b157c59b548d4f29f20bd1a";
assert.equal(encodeCheckoutItems({ [A]: 2, [B]: 0 }), `${A}:2`);
assert.deepEqual(decodeCheckoutItems(`${A}:2,${B}:1`), [{ ticketTypeId: A, qty: 2 }, { ticketTypeId: B, qty: 1 }]);
assert.deepEqual(decodeCheckoutItems(`${A}:0,xx:1,${B}:-1,${B}:abc`), []);
assert.deepEqual(decodeCheckoutItems(undefined), []);

// tanggal filter (kalender WIB)
assert.equal(dateInputToIso("2026-12-20", "start"), "2026-12-19T17:00:00.000Z");
assert.equal(dateInputToIso("2026-12-20", "end"), "2026-12-20T16:59:59.999Z");
assert.equal(dateInputToIso("20-12-2026", "start"), undefined);

// poin & harga (sama dengan backend check-utils)
const rules = { pointValueRupiah: 10, maxPointsRedeemPercent: 50, rupiahPerPointEarned: 1000 };
assert.equal(maxRedeemablePoints(100000, 999999, rules), 5000);
assert.equal(maxRedeemablePoints(100000, 1200, rules), 1200);
assert.equal(maxRedeemablePoints(99999, 999999, rules), 4999);
assert.equal(maxRedeemablePoints(0, 500, rules), 0);
assert.deepEqual(priceOrder(200000, 1000, rules), { subtotal: 200000, pointsUsed: 1000, discount: 10000, total: 190000, pointsEarned: 190 });
assert.equal(secondsLeft("2026-01-01T00:10:00Z", Date.parse("2026-01-01T00:00:00Z")), 600);
assert.equal(secondsLeft("2026-01-01T00:00:00Z", Date.parse("2026-01-01T00:10:00Z")), 0);
assert.equal(secondsLeft(undefined), 0);
assert.equal(formatCountdown(605), "10:05");

// profil & notifikasi
assert.equal(isValidPhone(normalizePhone("0812-3456 7890")), true);
assert.equal(isValidPhone("+6281234567890"), true);
assert.equal(isValidPhone("0712345678"), false);
assert.equal(isValidPhone("081234567"), false);
assert.equal(isValidPhone("0812345678901234"), false);
assert.equal(avatarFileError({ type: "image/png", size: 1000 }), "");
assert.notEqual(avatarFileError({ type: "image/gif", size: 1000 }), "");
assert.notEqual(avatarFileError({ type: "image/jpeg", size: 4 * 1024 * 1024 + 1 }), "");
const n = { type: "payment_success", refType: "order" as const, orderCode: "ORD-1", eventSlug: null };
assert.equal(notificationHref({ ...n, link: "/tickets/ORD-1" }), "/tickets/ORD-1");
assert.equal(notificationHref({ ...n, link: "https://evil.com" }), "/tickets/ORD-1");
assert.equal(notificationHref({ ...n, link: "//evil.com" }), "/tickets/ORD-1");
assert.equal(notificationHref({ ...n, type: "order_created", link: "" }), "/payment-status/ORD-1");
assert.equal(notificationHref({ type: "event_cancelled", link: "", refType: "event", orderCode: null, eventSlug: "konser-a" }), "/event/konser-a");
assert.equal(notificationHref({ type: "announcement", link: "", refType: null, orderCode: null, eventSlug: null }), "/notifications");

// form acara admin: jam dibaca di zona acara
assert.equal(zonedInputToIso("2026-12-20T19:00", "WIB"), "2026-12-20T12:00:00.000Z");
assert.equal(zonedInputToIso("2026-12-20T19:00", "WITA"), "2026-12-20T11:00:00.000Z");
assert.equal(zonedInputToIso("2026-12-20T19:00", "WIT"), "2026-12-20T10:00:00.000Z");
assert.equal(zonedInputToIso("", "WIB"), null);
assert.equal(isoToZonedInput("2026-12-20T11:00:00.000Z", "WITA"), "2026-12-20T19:00");
assert.equal(isoToZonedInput(null, "WIB"), "");

// W5b: rentang tanggal laporan admin
assert.deepEqual(rangeParams("", ""), {});
assert.deepEqual(rangeParams("2026-12-01", ""), {});
assert.deepEqual(rangeParams("2026-12-01", "2026-12-31"), { dateFrom: "2026-12-01", dateTo: "2026-12-31" });
assert.equal(rangeError("", ""), "");
assert.equal(rangeError("2026-12-01", ""), "Isi tanggal awal dan akhir");
assert.equal(rangeError("", "2026-12-01"), "Isi tanggal awal dan akhir");
assert.equal(rangeError("2026-12-31", "2026-12-01"), "Tanggal awal setelah tanggal akhir");
assert.equal(rangeError("2026-12-01", "2026-12-01"), "");

// W6: gambar hanya dari Cloudinary
assert.equal(isCloudinaryUrl("https://res.cloudinary.com/demo/image/upload/a.jpg"), true);
assert.equal(isCloudinaryUrl("http://res.cloudinary.com/demo/a.jpg"), false);
assert.equal(isCloudinaryUrl("https://res.cloudinary.com.evil.test/a.jpg"), false);
assert.equal(isCloudinaryUrl("https://picsum.photos/800/600"), false);
assert.equal(isCloudinaryUrl("user.jpg"), false);
assert.equal(isCloudinaryUrl(null), false);

console.log("check-utils: semua OK");
