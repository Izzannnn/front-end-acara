// Rentang tanggal laporan admin: keduanya diisi atau keduanya kosong (YYYY-MM-DD hari WIB, dibaca backend).
export const rangeParams = (from: string, to: string): { dateFrom?: string; dateTo?: string } =>
    from && to ? { dateFrom: from, dateTo: to } : {};

export const rangeError = (from: string, to: string): string =>
    Boolean(from) !== Boolean(to) ? "Isi tanggal awal dan akhir" : from && to && from > to ? "Tanggal awal setelah tanggal akhir" : "";
