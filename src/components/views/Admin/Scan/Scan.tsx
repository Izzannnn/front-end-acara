import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { IDetectedBarcode, IScannerError } from "@yudiel/react-qr-scanner";
import dynamic from "next/dynamic";
import { FormEvent, useRef, useState } from "react";
import { FiAlertTriangle, FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import adminServices from "@/services/admin.service";
import { IScanResult } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { formatDateTime } from "@/utils/format";
import { EventPicker, num } from "../shared";

// Kamera hanya ada di browser.
const Scanner = dynamic(() => import("@yudiel/react-qr-scanner").then((m) => m.Scanner), {
    ssr: false,
    loading: () => <Skeleton className="aspect-square w-full" />,
});

const CAMERA_ERRORS: Partial<Record<IScannerError["kind"], string>> = {
    "permission-denied": "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai input kode manual.",
    "no-camera": "Kamera tidak ditemukan. Pakai input kode manual.",
    "in-use": "Kamera sedang dipakai aplikasi lain.",
    "insecure-context": "Kamera hanya bisa dipakai lewat HTTPS (atau localhost).",
    unsupported: "Browser ini tidak mendukung pemindai. Pakai input kode manual.",
};

type Outcome = { code: string; data: IScanResult } | { code: string; failed: string };

const ResultCard = ({ outcome }: { outcome: Outcome }) => {
    if ("failed" in outcome) {
        return (
            <div role="alert" className="flex gap-3 rounded-2xl border-2 border-ink bg-sand p-4">
                <FiAlertTriangle className="mt-0.5 shrink-0 text-xl" aria-hidden="true" />
                <div><p className="font-bold">Coba scan lagi</p><p className="text-sm">{outcome.failed}</p><p className="mt-1 font-mono text-xs">{outcome.code}</p></div>
            </div>
        );
    }
    const r = outcome.data;
    if (r.result === "valid") {
        return (
            <div role="status" className="flex gap-3 rounded-2xl border-2 border-ink bg-[#C8F2C2] p-4 text-[#14532D]">
                <FiCheckCircle className="mt-0.5 shrink-0 text-2xl" aria-hidden="true" />
                <div>
                    <p className="font-display text-xl font-extrabold">VALID</p>
                    <p className="font-semibold">{r.ticket.holderName || "-"} · {r.ticket.ticketType}</p>
                    <p className="text-sm">{r.ticket.eventTitle}</p>
                    <p className="mt-1 font-mono text-xs">{outcome.code}</p>
                </div>
            </div>
        );
    }
    if (r.result === "used") {
        return (
            <div role="alert" className="flex gap-3 rounded-2xl border-2 border-ink bg-[#FFE3B3] p-4 text-[#7A4300]">
                <FiClock className="mt-0.5 shrink-0 text-2xl" aria-hidden="true" />
                <div>
                    <p className="font-display text-xl font-extrabold">SUDAH DIPAKAI</p>
                    <p className="font-semibold">Check-in {formatDateTime(r.usedAt)}</p>
                    <p className="mt-1 font-mono text-xs">{outcome.code}</p>
                </div>
            </div>
        );
    }
    return (
        <div role="alert" className="flex gap-3 rounded-2xl border-2 border-ink bg-[#FFD9D6] p-4 text-[#9B1C12]">
            <FiXCircle className="mt-0.5 shrink-0 text-2xl" aria-hidden="true" />
            <div>
                <p className="font-display text-xl font-extrabold">TIDAK VALID</p>
                <p className="font-semibold">{r.message}</p>
                <p className="mt-1 font-mono text-xs">{outcome.code}</p>
            </div>
        </div>
    );
};

const Summary = ({ eventId }: { eventId: string }) => {
    const summary = useQuery({
        queryKey: ["admin", "scan", "summary", eventId],
        queryFn: async () => (await adminServices.scanSummary(eventId)).data.data,
        refetchInterval: 30_000,
        refetchIntervalInBackground: false,
    });
    if (summary.isError) return <ErrorState message={getErrorMessage(summary.error, "Gagal memuat ringkasan.")} onRetry={() => void summary.refetch()} />;
    const s = summary.data;
    if (!s) return <Skeleton className="h-40" />;
    const pct = s.totalTickets ? Math.round((s.checkedIn / s.totalTickets) * 100) : 0;
    return (
        <div className="space-y-3 text-sm">
            <p className="font-display text-3xl font-extrabold">{num(s.checkedIn)}<span className="text-base font-semibold text-[#6F6256]"> / {num(s.totalTickets)} masuk</span></p>
            <div className="h-2 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Persentase check-in">
                <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-[#6F6256]">Belum masuk: {num(s.remaining)}</p>
            {s.ticketTypes.length > 0 && (
                <ul className="divide-y divide-ink/10">
                    {s.ticketTypes.map((t) => <li key={t.ticketTypeId} className="flex justify-between py-1.5"><span>{t.name}</span><span className="font-semibold">{num(t.checkedIn)} / {num(t.total)}</span></li>)}
                </ul>
            )}
        </div>
    );
};

const Scan = () => {
    const queryClient = useQueryClient();
    const [eventId, setEventId] = useState("");
    const [manual, setManual] = useState("");
    const [outcome, setOutcome] = useState<Outcome | null>(null);
    const [cameraError, setCameraError] = useState("");
    // Kunci sinkron: onScan bisa terpanggil lagi sebelum state "paused" sempat dirender.
    const busy = useRef(false);
    // Kode yang sama dari kamera diabaikan 3 detik setelah "Scan berikutnya" (tiket masih di depan kamera).
    const last = useRef({ code: "", at: 0 });

    const validate = useMutation({
        mutationFn: async (code: string) => (await adminServices.scan(eventId, code)).data.data,
        onSuccess: (data, code) => {
            setOutcome({ code, data });
            if (data.result === "valid") void queryClient.invalidateQueries({ queryKey: ["admin", "scan", "summary", eventId] });
        },
        // Benturan (transaksi bersamaan), koneksi putus, atau 5xx: tiket tidak berubah, aman di-scan ulang.
        onError: (error, code) => setOutcome({ code, failed: getErrorMessage(error, "Gagal memproses tiket.") }),
    });

    const submit = (raw: string, fromCamera = false) => {
        const code = raw.trim().toUpperCase();
        if (!code || !eventId || busy.current) return;
        if (fromCamera && code === last.current.code && Date.now() - last.current.at < 3000) return;
        busy.current = true;
        last.current = { code, at: Infinity };
        validate.mutate(code);
    };
    const next = () => {
        busy.current = false;
        last.current = { ...last.current, at: Date.now() };
        setOutcome(null);
        setManual("");
    };
    const paused = Boolean(outcome) || validate.isPending;

    return (
        <div className="space-y-4">
            <EventPicker label="Pilih acara" value={eventId} onChange={(id) => { setEventId(id); next(); }} statuses={["published"]} className="max-w-xl" />
            {!eventId ? (
                <Card calm className="p-6 text-center text-sm text-[#6F6256]">Pilih acara dulu. Tiket dari acara lain akan ditolak.</Card>
            ) : (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_1fr]">
                    <div className="space-y-3">
                        <Card calm className="overflow-hidden">
                            {cameraError ? (
                                <p role="alert" className="p-6 text-sm text-danger">{cameraError}</p>
                            ) : (
                                <Scanner
                                    key={eventId}
                                    paused={paused}
                                    formats={["qr_code"]}
                                    sound={false}
                                    allowMultiple
                                    scanDelay={500}
                                    onScan={(codes: IDetectedBarcode[]) => submit(codes[0]?.rawValue ?? "", true)}
                                    onError={(err: IScannerError) => setCameraError(CAMERA_ERRORS[err.kind] ?? `Kamera gagal dibuka: ${err.message}`)}
                                />
                            )}
                        </Card>
                        <form
                            noValidate
                            className="flex gap-2"
                            onSubmit={(e: FormEvent) => { e.preventDefault(); if (outcome) next(); submit(manual); }}
                        >
                            <Input aria-label="Kode tiket" placeholder="Kode tiket, mis. TKT-8F3K2M9Q" value={manual} onValueChange={setManual} maxLength={50} autoCapitalize="characters" autoComplete="off" />
                            <Button calm type="submit" isLoading={validate.isPending} isDisabled={validate.isPending || !manual.trim()}>Cek</Button>
                        </form>
                    </div>
                    <div className="space-y-4">
                        <div aria-live="polite">
                            {validate.isPending ? <Skeleton className="h-28" /> : outcome ? (
                                <div className="space-y-3">
                                    <ResultCard outcome={outcome} />
                                    <Button calm onPress={next} className="w-full sm:w-auto">Scan berikutnya</Button>
                                </div>
                            ) : (
                                <Card calm className="p-4 text-sm text-[#6F6256]">Arahkan kamera ke QR tiket. Pemindai berhenti setelah membaca satu kode.</Card>
                            )}
                        </div>
                        <Card calm className="p-4">
                            <h2 className="mb-3 font-display text-lg font-bold">Ringkasan check-in</h2>
                            <Summary eventId={eventId} />
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Scan;
