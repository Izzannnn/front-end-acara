// Rumus poin sama dengan backend (utils/order-pricing.ts). Backend tetap yang menentukan saat order dibuat.
interface IPointRulesInput {
    pointValueRupiah: number;
    maxPointsRedeemPercent: number;
    rupiahPerPointEarned: number;
}

export const maxRedeemablePoints = (subtotal: number, balance: number, rules: IPointRulesInput): number => {
    if (subtotal <= 0 || rules.pointValueRupiah <= 0) return 0;
    const byPercent = Math.floor((subtotal * rules.maxPointsRedeemPercent) / 100 / rules.pointValueRupiah);
    return Math.max(0, Math.min(byPercent, balance));
};

export const priceOrder = (subtotal: number, pointsUsed: number, rules: IPointRulesInput) => {
    const discount = pointsUsed * rules.pointValueRupiah;
    const total = subtotal - discount;
    return { subtotal, pointsUsed, discount, total, pointsEarned: rules.rupiahPerPointEarned > 0 ? Math.floor(total / rules.rupiahPerPointEarned) : 0 };
};

// Sisa waktu bayar dalam detik (tidak negatif).
export const secondsLeft = (expiredAt: string | undefined, now = Date.now()): number => {
    const end = expiredAt ? new Date(expiredAt).getTime() : NaN;
    return Number.isFinite(end) ? Math.max(0, Math.floor((end - now) / 1000)) : 0;
};

export const formatCountdown = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
