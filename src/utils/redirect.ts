export const DEFAULT_MEMBER_PATH = "/home";
export const ADMIN_HOME_PATH = "/admin/dashboard";

// Tujuan setelah login hanya boleh path internal: diawali satu "/", bukan "//",
// tanpa backslash, karakter kontrol, atau skema URL. Selain itu pakai fallback.
export const safeCallbackUrl = (raw: unknown, fallback: string = DEFAULT_MEMBER_PATH): string => {
    if (typeof raw !== "string") return fallback;
    let value: string;
    try {
        value = decodeURIComponent(raw.trim());
    } catch {
        return fallback;
    }
    if (!value.startsWith("/") || value.startsWith("//")) return fallback;
    // eslint-disable-next-line no-control-regex
    if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
    // Kembali ke halaman auth hanya membuat loop login.
    if (value === "/auth" || value.startsWith("/auth/")) return fallback;
    return value;
};

// Admin selalu ke dashboard admin; member ke callbackUrl yang valid atau /home.
export const homeForRole = (role: string | undefined, callbackUrl?: unknown): string =>
    role === "admin" ? ADMIN_HOME_PATH : safeCallbackUrl(callbackUrl);
