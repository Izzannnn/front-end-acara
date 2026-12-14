// Self-check util tanpa framework tes. Jalankan: npm run check (Node >= 22.18, type stripping bawaan).
import assert from "node:assert/strict";
import { safeCallbackUrl, homeForRole } from "../src/utils/redirect.ts";
import { toLoginErrorCode, jwtExpiresAt, isAccessTokenExpired } from "../src/utils/auth-errors.ts";
import { eventStatusBadge } from "../src/utils/event.ts";
import { formatRupiah, formatEventDateTime } from "../src/utils/format.ts";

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

console.log("check-utils: semua OK");
