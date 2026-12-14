import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { eventKeys } from "@/hooks/useEventQueries";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { IAdminEventDetail, IAdminMaster, IEventPayload, MasterKind } from "@/types/Admin";
import { getErrorMessage } from "@/utils/error";
import { isoToZonedInput, zonedInputToIso } from "@/utils/format";

export interface IEventFormState {
    title: string;
    description: string;
    poster: string | null;
    gallery: string[];
    genres: string[];
    cityId: string;
    venueName: string;
    address: string;
    startAt: string; // datetime-local di zona acara
    endAt: string;
    timezone: string;
    artists: string[];
    organizerName: string;
    organizerLogo: string | null;
    terms: string;
    isFeatured: boolean;
}

const EMPTY: IEventFormState = {
    title: "", description: "", poster: null, gallery: [], genres: [], cityId: "", venueName: "", address: "",
    startAt: "", endAt: "", timezone: "WIB", artists: [], organizerName: "", organizerLogo: null, terms: "", isFeatured: false,
};

const fromEvent = (e: IAdminEventDetail): IEventFormState => ({
    title: e.title,
    description: e.description ?? "",
    poster: e.poster || null,
    gallery: e.gallery ?? [],
    genres: e.genres.map((g) => g._id),
    cityId: e.cityId?._id ?? "",
    venueName: e.venueName,
    address: e.address,
    startAt: isoToZonedInput(e.startAt, e.timezone),
    endAt: isoToZonedInput(e.endAt, e.timezone),
    timezone: e.timezone,
    artists: e.artists.map((a) => a._id),
    organizerName: e.organizerName,
    organizerLogo: e.organizerLogo ?? null,
    terms: e.terms ?? "",
    isFeatured: Boolean(e.isFeatured),
});

export const validateEvent = (f: IEventFormState): Partial<Record<keyof IEventFormState, string>> => {
    const errors: Partial<Record<keyof IEventFormState, string>> = {};
    if (!f.title.trim()) errors.title = "Judul wajib diisi";
    else if (f.title.trim().length > 200) errors.title = "Maksimal 200 karakter";
    if (!f.poster) errors.poster = "Poster wajib diunggah";
    if (f.genres.length === 0) errors.genres = "Pilih minimal 1 genre";
    if (!f.cityId) errors.cityId = "Pilih kota";
    if (!f.venueName.trim()) errors.venueName = "Nama venue wajib diisi";
    if (!f.address.trim()) errors.address = "Alamat wajib diisi";
    const start = zonedInputToIso(f.startAt, f.timezone);
    const end = zonedInputToIso(f.endAt, f.timezone);
    if (!start) errors.startAt = "Waktu mulai wajib diisi";
    if (f.endAt && !end) errors.endAt = "Waktu selesai tidak valid";
    if (start && end && end <= start) errors.endAt = "Waktu selesai harus setelah waktu mulai";
    if (f.artists.length === 0) errors.artists = "Pilih minimal 1 artis";
    if (!f.organizerName.trim()) errors.organizerName = "Nama penyelenggara wajib diisi";
    return errors;
};

const toPayload = (f: IEventFormState): IEventPayload => ({
    title: f.title.trim(),
    description: f.description,
    poster: f.poster ?? "",
    gallery: f.gallery,
    genres: f.genres,
    cityId: f.cityId,
    venueName: f.venueName.trim(),
    address: f.address.trim(),
    startAt: zonedInputToIso(f.startAt, f.timezone)!,
    endAt: zonedInputToIso(f.endAt, f.timezone),
    timezone: f.timezone,
    artists: f.artists,
    organizerName: f.organizerName.trim(),
    organizerLogo: f.organizerLogo,
    terms: f.terms,
    isFeatured: f.isFeatured,
});

// Pilihan aktif + yang sudah terpilih di acara (bisa saja sudah dinonaktifkan).
const withSelected = (active: IAdminMaster[] | undefined, selected: { _id: string; name: string }[]) => {
    const list = [...(active ?? [])];
    for (const s of selected) if (!list.some((a) => a._id === s._id)) list.push({ ...s, isActive: false });
    return list;
};

const useMasters = (kind: MasterKind, enabled: boolean) =>
    useQuery({
        queryKey: ["admin", "masters", kind, "active"],
        queryFn: async () => (await adminServices.activeMasters(kind)).data.data,
        enabled,
        staleTime: 60_000,
    });

const useEventForm = (id?: string) => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isReady } = useViewer();

    const event = useQuery({
        queryKey: ["admin", "events", "detail", id],
        queryFn: async () => (await adminServices.event(id!)).data.data,
        enabled: isReady && Boolean(id),
    });
    const genres = useMasters("genres", isReady);
    const cities = useMasters("cities", isReady);
    const artists = useMasters("artists", isReady);

    const [form, setForm] = useState<IEventFormState>(EMPTY);
    const [loadedId, setLoadedId] = useState<string | null>(null);
    useEffect(() => {
        if (event.data && loadedId !== event.data._id) {
            setForm(fromEvent(event.data));
            setLoadedId(event.data._id);
        }
    }, [event.data, loadedId]);

    const [submitted, setSubmitted] = useState(false);
    const errors = validateEvent(form);
    const set = <K extends keyof IEventFormState>(key: K, value: IEventFormState[K]) => setForm((f) => ({ ...f, [key]: value }));

    const refreshAll = () => {
        void queryClient.invalidateQueries({ queryKey: ["admin"] });
        void queryClient.invalidateQueries({ queryKey: eventKeys.all });
    };

    const save = useMutation({
        mutationFn: async () => {
            const payload = toPayload(form);
            if (id) {
                await adminServices.updateEvent(id, payload);
                return id;
            }
            return (await adminServices.createEvent(payload)).data.data._id;
        },
        onSuccess: (savedId) => {
            refreshAll();
            if (id) {
                toast.success("Acara disimpan.");
            } else {
                toast.success("Acara dibuat sebagai draft. Tambahkan jenis tiket, lalu publish.");
                void router.replace(`/admin/events/${savedId}`);
            }
        },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal menyimpan acara.")),
    });

    const ev = event.data;
    return {
        event,
        form,
        set,
        setForm,
        errors,
        showErrors: submitted,
        genreOptions: withSelected(genres.data, ev?.genres ?? []),
        cityOptions: withSelected(cities.data, ev?.cityId ? [ev.cityId] : []),
        artistOptions: withSelected(artists.data, ev?.artists ?? []),
        mastersLoading: genres.isPending || cities.isPending || artists.isPending,
        mastersError: genres.isError || cities.isError || artists.isError,
        isSaving: save.isPending,
        submit: () => {
            setSubmitted(true);
            if (Object.keys(errors).length > 0) {
                toast.error("Periksa kembali isian yang ditandai.");
                return;
            }
            if (!save.isPending) save.mutate();
        },
        refreshAll,
    };
};

export default useEventForm;
