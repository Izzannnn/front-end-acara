import environment from "@/config/environment";

export type SnapResult = "success" | "pending" | "error" | "close";

interface SnapCallbacks {
    onSuccess: () => void;
    onPending: () => void;
    onError: () => void;
    onClose: () => void;
}

declare global {
    interface Window {
        snap?: { pay: (token: string, callbacks: SnapCallbacks) => void };
    }
}

const SNAP_URL = {
    sandbox: "https://app.sandbox.midtrans.com/snap/snap.js",
    production: "https://app.midtrans.com/snap/snap.js",
};

let loading: Promise<void> | null = null;

// Memuat snap.js sekali saja dan hanya di browser.
export const loadSnap = (): Promise<void> => {
    if (typeof window === "undefined") return Promise.reject(new Error("Snap hanya bisa dimuat di browser."));
    if (window.snap) return Promise.resolve();
    if (!environment.MIDTRANS_CLIENT_KEY) return Promise.reject(new Error("Pembayaran belum dikonfigurasi (Client Key Midtrans kosong)."));
    loading ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SNAP_URL[environment.MIDTRANS_ENV as keyof typeof SNAP_URL];
        script.setAttribute("data-client-key", environment.MIDTRANS_CLIENT_KEY);
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
            loading = null;
            script.remove();
            reject(new Error("Gagal memuat halaman pembayaran. Periksa koneksi lalu coba lagi."));
        };
        document.body.appendChild(script);
    });
    return loading;
};

// Membuka popup Snap dan selesai saat popup ditutup apa pun hasilnya. Hasil callback tidak dipercaya:
// pemanggil wajib mengecek GET /orders/:code/status.
export const openSnap = async (token: string): Promise<SnapResult> => {
    await loadSnap();
    return new Promise<SnapResult>((resolve) => {
        window.snap?.pay(token, {
            onSuccess: () => resolve("success"),
            onPending: () => resolve("pending"),
            onError: () => resolve("error"),
            onClose: () => resolve("close"),
        });
    });
};
