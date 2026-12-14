import { Select, SelectItem, Switch, Textarea } from "@nextui-org/react";
import Link from "next/link";
import { FiTrash2 } from "react-icons/fi";
import ImageUpload, { FilePicker, useAdminUpload } from "@/components/commons/ImageUpload";
import PosterImage from "@/components/commons/PosterImage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage, getErrorStatus } from "@/utils/error";
import EventActions from "./EventActions";
import TicketTypes from "./TicketTypes";
import useEventForm from "./useEventForm";

const MAX_GALLERY = 20;
const TIMEZONES = ["WIB", "WITA", "WIT"];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <Card calm className="space-y-4 p-5">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        {children}
    </Card>
);

const EventForm = ({ id }: { id?: string }) => {
    const f = useEventForm(id);
    const gallery = useAdminUpload();
    const { form, set } = f;
    const err = (key: keyof typeof f.errors) => (f.showErrors ? f.errors[key] : undefined);
    const inv = (key: keyof typeof f.errors) => Boolean(err(key));

    if (id && f.event.isError) {
        return getErrorStatus(f.event.error) === 404
            ? <EmptyState title="Acara tidak ditemukan" action={<Button calm as={Link} href="/admin/events">Kembali</Button>} />
            : <ErrorState message={getErrorMessage(f.event.error, "Gagal memuat acara.")} onRetry={() => void f.event.refetch()} />;
    }
    if ((id && !f.event.data) || f.mastersLoading) return <div className="space-y-4"><Skeleton className="h-16" /><Skeleton className="h-96" /></div>;
    if (f.mastersError) return <ErrorState message="Gagal memuat genre, kota, atau artis." />;

    const ev = f.event.data;
    const readOnly = ev?.status === "cancelled";

    return (
        <div className="space-y-5">
            <Link href="/admin/events" className="text-sm text-[#6F6256] hover:text-brand">← Daftar acara</Link>
            {ev && <EventActions event={ev} onChanged={f.refreshAll} />}
            {readOnly && <p className="rounded-xl bg-danger-50 p-3 text-sm text-danger">Acara ini sudah dibatalkan dan tidak bisa diedit.</p>}

            <fieldset disabled={readOnly || f.isSaving} className="space-y-5">
                <Section title="Informasi dasar">
                    <Input label="Judul acara" value={form.title} onValueChange={(v) => set("title", v)} isRequired maxLength={200} isInvalid={inv("title")} errorMessage={err("title")} />
                    <div className="grid gap-5 md:grid-cols-2">
                        <ImageUpload label="Poster" required value={form.poster} onChange={(url) => set("poster", url)} error={err("poster")} />
                        <ImageUpload label="Logo penyelenggara (opsional)" value={form.organizerLogo} onChange={(url) => set("organizerLogo", url)} aspect="aspect-square max-w-[160px]" />
                    </div>
                    <Select label="Genre" selectionMode="multiple" variant="bordered" isRequired selectedKeys={new Set(form.genres)}
                        onSelectionChange={(keys) => set("genres", Array.from(keys as Set<string>))} isInvalid={inv("genres")} errorMessage={err("genres")}>
                        {f.genreOptions.map((g) => <SelectItem key={g._id}>{g.isActive ? g.name : `${g.name} (nonaktif)`}</SelectItem>)}
                    </Select>
                    <Input label="Nama penyelenggara" value={form.organizerName} onValueChange={(v) => set("organizerName", v)} isRequired isInvalid={inv("organizerName")} errorMessage={err("organizerName")} />
                    <Textarea label="Deskripsi" variant="bordered" minRows={4} value={form.description} onValueChange={(v) => set("description", v)} />
                </Section>

                <Section title="Waktu dan lokasi">
                    <div className="grid gap-4 md:grid-cols-3">
                        <Select label="Zona waktu" variant="bordered" disallowEmptySelection selectedKeys={[form.timezone]} onChange={(e) => e.target.value && set("timezone", e.target.value)}
                            description="Jam di bawah dibaca menurut zona ini.">
                            {TIMEZONES.map((tz) => <SelectItem key={tz}>{tz}</SelectItem>)}
                        </Select>
                        <Input label={`Mulai (${form.timezone})`} type="datetime-local" value={form.startAt} onValueChange={(v) => set("startAt", v)} isRequired isInvalid={inv("startAt")} errorMessage={err("startAt")} />
                        <Input label={`Selesai (${form.timezone}, opsional)`} type="datetime-local" value={form.endAt} onValueChange={(v) => set("endAt", v)} isInvalid={inv("endAt")} errorMessage={err("endAt")} />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <Select label="Kota" variant="bordered" isRequired selectedKeys={form.cityId ? [form.cityId] : []} onChange={(e) => set("cityId", e.target.value)} isInvalid={inv("cityId")} errorMessage={err("cityId")}>
                            {f.cityOptions.map((c) => <SelectItem key={c._id}>{c.isActive ? c.name : `${c.name} (nonaktif)`}</SelectItem>)}
                        </Select>
                        <Input label="Nama venue" value={form.venueName} onValueChange={(v) => set("venueName", v)} isRequired isInvalid={inv("venueName")} errorMessage={err("venueName")} />
                    </div>
                    <Input label="Alamat" value={form.address} onValueChange={(v) => set("address", v)} isRequired isInvalid={inv("address")} errorMessage={err("address")} />
                </Section>

                <Section title="Line-up">
                    {/* shortcut: Select memuat semua artis aktif; ganti ke pencarian bila artis sudah ribuan. */}
                    <Select label="Artis / band" selectionMode="multiple" variant="bordered" isRequired selectedKeys={new Set(form.artists)}
                        onSelectionChange={(keys) => set("artists", Array.from(keys as Set<string>))} isInvalid={inv("artists")} errorMessage={err("artists")}>
                        {f.artistOptions.map((a) => <SelectItem key={a._id}>{a.isActive ? a.name : `${a.name} (nonaktif)`}</SelectItem>)}
                    </Select>
                    {f.artistOptions.length === 0 && <p className="text-sm text-[#6F6256]">Belum ada artis aktif. Tambahkan di menu <Link href="/admin/categories?tab=artists" className="text-brand underline">Kategori</Link>.</p>}
                </Section>

                <Section title={`Galeri (opsional, maks ${MAX_GALLERY})`}>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {form.gallery.map((url, i) => (
                            <div key={url} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-ink/10">
                                <PosterImage src={url} alt={`Galeri ${i + 1}`} sizes="200px" />
                                {!readOnly && (
                                    <button type="button" aria-label={`Hapus foto galeri ${i + 1}`} onClick={() => set("gallery", form.gallery.filter((g) => g !== url))}
                                        className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-danger shadow">
                                        <FiTrash2 aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    {!readOnly && form.gallery.length < MAX_GALLERY && (
                        <FilePicker multiple disabled={gallery.isUploading} onFiles={async (files) => {
                            // Diunggah satu per satu; urutan dipertahankan.
                            for (const file of files.slice(0, MAX_GALLERY - form.gallery.length)) {
                                const url = await gallery.upload(file);
                                if (url) f.setForm((prev) => ({ ...prev, gallery: [...prev.gallery, url].slice(0, MAX_GALLERY) }));
                            }
                        }}>
                            {gallery.isUploading ? "Mengunggah..." : "Tambah foto"}
                        </FilePicker>
                    )}
                    {gallery.error && <p role="alert" className="text-xs font-medium text-danger">{gallery.error}</p>}
                </Section>

                <Section title="Syarat dan ketentuan">
                    <Textarea aria-label="Syarat dan ketentuan" variant="bordered" minRows={4} value={form.terms} onValueChange={(v) => set("terms", v)} />
                    <Switch isSelected={form.isFeatured} onValueChange={(v) => set("isFeatured", v)} isDisabled={readOnly}>Tampilkan sebagai acara unggulan</Switch>
                </Section>
            </fieldset>

            {!readOnly && (
                <div className="sticky bottom-0 z-10 -mx-1 flex justify-end gap-2 border-t border-ink/10 bg-cream/95 p-3 backdrop-blur">
                    <Button calm variant="secondary" as={Link} href="/admin/events" isDisabled={f.isSaving}>Batal</Button>
                    <Button calm onPress={f.submit} isLoading={f.isSaving} isDisabled={f.isSaving || gallery.isUploading}>{id ? "Simpan acara" : "Buat acara (draft)"}</Button>
                </div>
            )}

            {ev ? (
                <Section title="Jenis tiket">
                    <TicketTypes eventId={ev._id} timezone={ev.timezone} ticketTypes={ev.ticketTypes} readOnly={readOnly} onSaved={f.refreshAll} />
                    {form.timezone !== ev.timezone && <p className="text-xs text-warning-700">Zona waktu diubah tapi belum disimpan. Jadwal penjualan tiket masih dibaca dalam {ev.timezone}.</p>}
                </Section>
            ) : (
                <p className="text-sm text-[#6F6256]">Jenis tiket bisa ditambahkan setelah acara dibuat.</p>
            )}
        </div>
    );
};

export default EventForm;
