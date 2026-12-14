import axios from "axios";

// Pesan untuk ditampilkan ke user: pesan backend ({ message }) bila ada, bukan "Request failed with status code 409".
export const getErrorMessage = (error: unknown, fallback = "Terjadi kesalahan, coba lagi."): string => {
    if (axios.isAxiosError(error)) {
        if (error.code === "ECONNABORTED") return "Server terlalu lama merespons. Coba lagi.";
        if (!error.response) return "Tidak dapat terhubung ke server. Periksa koneksi internet.";
        const message = (error.response.data as { message?: unknown } | undefined)?.message;
        if (typeof message === "string" && message) return message;
        return fallback;
    }
    if (error instanceof Error && error.message) return error.message;
    return fallback;
};

export const getErrorStatus = (error: unknown): number | undefined =>
    axios.isAxiosError(error) ? error.response?.status : undefined;
