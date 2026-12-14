import { Switch } from "@nextui-org/react";
import Link from "next/link";
import { FiAlertCircle, FiCalendar, FiMapPin } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage, getErrorStatus } from "@/utils/error";
import { formatEventDateTime, formatRupiah } from "@/utils/format";
import useCheckout from "./useCheckout";

const Row = (props: { label: string; value: string; strong?: boolean; className?: string }) => (
    <div className={`flex items-center justify-between gap-4 ${props.className ?? ""}`}>
        <span className={props.strong ? "font-semibold" : "text-[#6F6256]"}>{props.label}</span>
        <span className={props.strong ? "font-display text-xl font-bold" : "font-semibold"}>{props.value}</span>
    </div>
);

const Checkout = () => {
    const c = useCheckout();
    const event = c.event.data;

    if (!c.slug) {
        return <EmptyState title="Belum ada tiket yang dipilih" description="Pilih tiket dari halaman acara." action={<Button as={Link} href="/home" variant="secondary">Cari Event</Button>} />;
    }
    if (c.event.isError) {
        return getErrorStatus(c.event.error) === 404
            ? <EmptyState title="Acara tidak ditemukan" action={<Button as={Link} href="/home" variant="secondary">Cari Event</Button>} />
            : <ErrorState message={getErrorMessage(c.event.error, "Gagal memuat acara.")} onRetry={() => void c.event.refetch()} />;
    }
    if (!event) {
        return (
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <Skeleton className="h-72" />
                <Skeleton className="h-72" />
            </div>
        );
    }

    const blocked = c.problems.length > 0;

    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
                <h1 className="font-display text-3xl font-extrabold tracking-tight">Checkout</h1>

                <Card className="flex gap-4 p-4">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-ink">
                        <PosterImage src={event.poster} alt={`Poster ${event.title}`} sizes="112px" />
                    </div>
                    <div className="min-w-0 text-sm">
                        <Link href={`/event/${event.slug}`} className="line-clamp-2 font-display text-lg font-bold hover:text-brand">{event.title}</Link>
                        <p className="mt-1 flex items-center gap-2 text-[#6F6256]"><FiCalendar aria-hidden="true" className="text-brand" />{formatEventDateTime(event.startAt, event.timezone)}</p>
                        <p className="flex items-center gap-2 text-[#6F6256]"><FiMapPin aria-hidden="true" className="text-brand" />{event.venueName}{event.cityId ? `, ${event.cityId.name}` : ""}</p>
                    </div>
                </Card>

                <Card className="p-5">
                    <h2 className="font-display text-lg font-bold">Tiket</h2>
                    <ul className="mt-3 divide-y divide-dashed divide-ink/20">
                        {c.lines.map(({ type, qty }) => (
                            <li key={type._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                                <span>
                                    <span className="block font-semibold">{type.name}</span>
                                    <span className="text-[#6F6256]">{qty} × {formatRupiah(type.price)}</span>
                                </span>
                                <span className="font-semibold">{formatRupiah(type.price * qty)}</span>
                            </li>
                        ))}
                    </ul>
                    {blocked && (
                        <div role="alert" className="mt-3 rounded-xl border border-danger/40 bg-danger-50 p-3 text-sm text-danger">
                            <p className="flex items-center gap-2 font-semibold"><FiAlertCircle aria-hidden="true" />Pesanan belum bisa dibuat</p>
                            <ul className="mt-1 list-disc pl-5">
                                {c.problems.map((p) => <li key={p}>{p}</li>)}
                            </ul>
                            <Link href={`/event/${event.slug}`} className="mt-2 inline-block font-semibold text-ink underline">Kembali ke acara</Link>
                        </div>
                    )}
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="font-display text-lg font-bold">Pakai poin</h2>
                            <p className="text-sm text-[#6F6256]">
                                {c.points.isPending ? "Memuat saldo..." : c.points.isError ? "Saldo poin gagal dimuat." : `Saldo ${c.balance.toLocaleString("id-ID")} poin`}
                            </p>
                        </div>
                        <Switch
                            aria-label="Pakai poin"
                            isSelected={c.usePoints}
                            onValueChange={c.setUsePoints}
                            isDisabled={c.maxPoints === 0 || c.isSubmitting}
                            classNames={{ wrapper: "group-data-[selected=true]:bg-brand" }}
                        />
                    </div>
                    {c.usePoints && (
                        <div className="mt-3">
                            <Input
                                type="number"
                                label="Jumlah poin"
                                min={0}
                                max={c.maxPoints}
                                value={String(c.pointsInput)}
                                onValueChange={(v) => c.setPointsInput(Number(v))}
                                onBlur={() => c.setPointsInput(c.price.pointsUsed)}
                                description={`Maksimal ${c.maxPoints.toLocaleString("id-ID")} poin untuk pesanan ini.`}
                            />
                        </div>
                    )}
                    {!c.points.isPending && c.maxPoints === 0 && c.price.subtotal > 0 && (
                        <p className="mt-2 text-xs text-[#6F6256]">Poin belum bisa dipakai untuk pesanan ini.</p>
                    )}
                </Card>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
                <Card className="space-y-3 p-5 text-sm">
                    <h2 className="font-display text-lg font-bold">Ringkasan</h2>
                    <Row label={`Subtotal (${c.totalQty} tiket)`} value={formatRupiah(c.price.subtotal)} />
                    {c.price.discount > 0 && <Row label={`Potongan ${c.price.pointsUsed.toLocaleString("id-ID")} poin`} value={`−${formatRupiah(c.price.discount)}`} />}
                    <Row label="Total bayar" value={formatRupiah(c.price.total)} strong className="border-t border-dashed border-ink/20 pt-3" />
                    {c.price.pointsEarned > 0 && <p className="text-xs text-[#6F6256]">Kamu akan mendapat {c.price.pointsEarned.toLocaleString("id-ID")} poin setelah pembayaran berhasil.</p>}
                    {c.submitError && <p role="alert" className="rounded-xl bg-danger-50 p-3 font-medium text-danger">{c.submitError}</p>}
                    <Button className="w-full" size="lg" onPress={c.submit} isLoading={c.isSubmitting} isDisabled={blocked || c.isSubmitting || c.points.isPending}>
                        {c.price.total === 0 ? "Pesan Sekarang" : "Bayar"}
                    </Button>
                    <p className="text-xs text-[#6F6256]">Kuota tiket dikunci selama waktu pembayaran. Harga dan poin dihitung ulang oleh server.</p>
                </Card>
            </aside>
        </div>
    );
};

export default Checkout;
