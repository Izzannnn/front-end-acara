import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useMe from "@/hooks/useMe";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { ISettings } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime, formatRupiah } from "@/utils/format";
import { AvatarForm, PasswordForm, ProfileForm } from "../../Profile/Profile";

// Batas sama dengan validasi backend (PUT /admin/settings).
const FIELDS: { key: keyof ISettings; label: string; min: number; max?: number; unit: string }[] = [
    { key: "paymentTimeoutMinutes", label: "Batas waktu bayar", min: 5, max: 60, unit: "menit" },
    { key: "maxTicketsPerOrder", label: "Maks tiket per order", min: 1, max: 10, unit: "tiket" },
    { key: "rupiahPerPointEarned", label: "Belanja per 1 poin", min: 1, unit: "rupiah" },
    { key: "pointValueRupiah", label: "Nilai 1 poin", min: 1, unit: "rupiah" },
    { key: "maxPointsRedeemPercent", label: "Maks bayar pakai poin", min: 0, max: 100, unit: "% dari subtotal" },
];

const fieldError = (value: string, f: (typeof FIELDS)[number]) => {
    if (!/^\d+$/.test(value)) return "Isi bilangan bulat";
    const n = Number(value);
    if (n < f.min) return `Minimal ${f.min}`;
    if (f.max !== undefined && n > f.max) return `Maksimal ${f.max}`;
    return "";
};

const SettingsForm = ({ initial, onSaved }: { initial: ISettings; onSaved: () => void }) => {
    const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((f) => [f.key, String(initial[f.key])])) as Record<keyof ISettings, string>);
    const errors = Object.fromEntries(FIELDS.map((f) => [f.key, fieldError(values[f.key], f)])) as Record<keyof ISettings, string>;
    const changed = FIELDS.filter((f) => !errors[f.key] && Number(values[f.key]) !== initial[f.key]);
    const invalid = Object.values(errors).some(Boolean);

    const save = useMutation({
        mutationFn: () => adminServices.updateSettings(Object.fromEntries(changed.map((f) => [f.key, Number(values[f.key])]))),
        onSuccess: () => { toast.success("Pengaturan disimpan."); onSaved(); },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal menyimpan pengaturan.")),
    });
    const earn = Number(values.rupiahPerPointEarned) || 0;
    const worth = Number(values.pointValueRupiah) || 0;

    return (
        <form noValidate className="space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); if (!invalid && changed.length && !save.isPending) save.mutate(); }}>
            <div className="grid gap-3 sm:grid-cols-2">
                {FIELDS.map((f) => (
                    <Input
                        key={f.key}
                        type="number"
                        inputMode="numeric"
                        label={f.label}
                        min={f.min}
                        max={f.max}
                        value={values[f.key]}
                        onValueChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))}
                        endContent={<span className="whitespace-nowrap text-xs text-[#8A7D70]">{f.unit}</span>}
                        isInvalid={Boolean(errors[f.key])}
                        errorMessage={errors[f.key]}
                        description={f.max === undefined ? `Minimal ${f.min}` : `${f.min}-${f.max}`}
                    />
                ))}
            </div>
            {earn > 0 && worth > 0 && (
                <p className="rounded-xl bg-sand p-3 text-sm">
                    Contoh: belanja {formatRupiah(100_000)} dapat {Math.floor(100_000 / earn).toLocaleString("id-ID")} poin, senilai {formatRupiah(Math.floor(100_000 / earn) * worth)}.
                </p>
            )}
            <p className="text-sm text-[#6F6256]">Perubahan hanya berlaku untuk order baru. Order yang sudah dibuat tetap memakai batas waktu, harga, dan poin saat order dibuat.</p>
            <Button calm type="submit" isLoading={save.isPending} isDisabled={save.isPending || invalid || changed.length === 0}>Simpan Pengaturan</Button>
        </form>
    );
};

const Settings = () => {
    const { isReady } = useViewer();
    const queryClient = useQueryClient();
    const settings = useQuery({
        queryKey: ["admin", "settings"],
        queryFn: async () => (await adminServices.settings()).data.data,
        enabled: isReady,
    });
    const me = useMe();

    return (
        <div className="grid gap-6 lg:grid-cols-2">
            <Card calm className="h-fit p-4">
                <h2 className="font-display text-lg font-bold">Aturan transaksi</h2>
                {settings.isError ? (
                    <ErrorState message={getErrorMessage(settings.error, "Gagal memuat pengaturan.")} onRetry={() => void settings.refetch()} />
                ) : !settings.data ? (
                    <Skeleton className="mt-4 h-72" />
                ) : (
                    <>
                        <p className="mb-4 text-xs text-[#8A7D70]">
                            {settings.data.updatedAt ? `Terakhir diubah ${formatDateTime(settings.data.updatedAt)}${settings.data.updatedBy ? ` oleh ${settings.data.updatedBy.fullname}` : ""}.` : "Masih memakai nilai bawaan."}
                        </p>
                        <SettingsForm
                            key={settings.data.updatedAt ?? "default"}
                            initial={settings.data.settings}
                            onSaved={() => void queryClient.invalidateQueries({ queryKey: ["admin", "settings"] })}
                        />
                    </>
                )}
            </Card>
            <div className="space-y-6">
                <Card calm className="p-4">
                    <h2 className="mb-4 font-display text-lg font-bold">Profil admin</h2>
                    {me.isError ? (
                        <ErrorState message={getErrorMessage(me.error, "Gagal memuat profil.")} onRetry={() => void me.refetch()} />
                    ) : !me.data ? <Skeleton className="h-64" /> : (
                        <div className="space-y-6">
                            <AvatarForm me={me.data} />
                            <ProfileForm key={me.data._id} me={me.data} />
                        </div>
                    )}
                </Card>
                <Card calm className="p-4">
                    <h2 className="mb-4 font-display text-lg font-bold">Ganti password</h2>
                    <PasswordForm />
                </Card>
            </div>
        </div>
    );
};

export default Settings;
