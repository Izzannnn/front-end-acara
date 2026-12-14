// Kode error login yang dikirim authorize() NextAuth ke UI lewat result.error.
export const AUTH_ERROR = {
    INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
    NOT_ACTIVATED: "NOT_ACTIVATED",
    DISABLED: "DISABLED",
} as const;

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
    [AUTH_ERROR.INVALID_CREDENTIALS]: "Username/email atau password salah.",
    [AUTH_ERROR.NOT_ACTIVATED]: "Akun belum diaktivasi. Cek email aktivasi atau kirim ulang.",
    [AUTH_ERROR.DISABLED]: "Akun dinonaktifkan. Hubungi admin untuk bantuan.",
    // NextAuth mengirim ini bila authorize() mengembalikan null.
    CredentialsSignin: "Username/email atau password salah.",
};

// Membaca pesan backend POST /auth/login (lihat auth.controller backend) menjadi kode.
export const toLoginErrorCode = (status: number | undefined, message: string): string => {
    if (status === 401) return AUTH_ERROR.INVALID_CREDENTIALS;
    if (status === 403 && /aktivasi/i.test(message)) return AUTH_ERROR.NOT_ACTIVATED;
    if (status === 403 && /nonaktif/i.test(message)) return AUTH_ERROR.DISABLED;
    return message;
};

// Payload JWT backend tanpa verifikasi tanda tangan (verifikasi tetap di backend); hanya untuk membaca exp.
export const jwtExpiresAt = (token: string): number | undefined => {
    try {
        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        return typeof payload.exp === "number" ? payload.exp * 1000 : undefined;
    } catch {
        return undefined;
    }
};

export const isAccessTokenExpired = (expiresAt: number | undefined, now = Date.now()): boolean =>
    typeof expiresAt === "number" && now >= expiresAt;
