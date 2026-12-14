import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { useEventList } from "@/hooks/useEventQueries";
import { IEventQuery } from "@/types/Event";
import { dateInputToIso } from "@/utils/format";

export const SORT_OPTIONS = [
    { key: "nearest", label: "Terdekat" },
    { key: "newest", label: "Terbaru" },
    { key: "cheapest", label: "Termurah" },
    { key: "popular", label: "Terpopuler" },
];

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 400;
export const SEARCH_MAX_LENGTH = 100;

type FilterKey = "search" | "cityId" | "genreId" | "dateFrom" | "dateTo" | "sort";

const str = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

// Filter Home disimpan di query URL: bisa dibagikan dan tombol back berfungsi.
const useHome = () => {
    const router = useRouter();
    const q = router.query;

    const filters = {
        search: str(q.search),
        cityId: str(q.cityId),
        genreId: str(q.genreId),
        dateFrom: str(q.dateFrom),
        dateTo: str(q.dateTo),
        sort: SORT_OPTIONS.some((o) => o.key === q.sort) ? str(q.sort) : "nearest",
    };
    const page = Math.max(1, Number.parseInt(str(q.page), 10) || 1);
    const dateError = filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo
        ? "Tanggal mulai tidak boleh setelah tanggal akhir."
        : "";

    const params: IEventQuery = useMemo(() => ({
        search: filters.search || undefined,
        cityId: filters.cityId || undefined,
        genreId: filters.genreId || undefined,
        // Rentang tanggal tidak valid tidak dikirim.
        dateFrom: dateError ? undefined : dateInputToIso(filters.dateFrom, "start"),
        dateTo: dateError ? undefined : dateInputToIso(filters.dateTo, "end"),
        sort: filters.sort,
        page,
        limit: PAGE_SIZE,
    }), [filters.search, filters.cityId, filters.genreId, filters.dateFrom, filters.dateTo, filters.sort, page, dateError]);

    // Tunggu query URL terbaca supaya tidak ada request tanpa filter lebih dulu.
    const events = useEventList(params, router.isReady);

    const updateQuery = (changes: Partial<Record<FilterKey | "page", string>>, mode: "push" | "replace" = "push") => {
        const next: Record<string, string> = {};
        for (const [key, value] of Object.entries({ ...router.query, ...changes })) {
            if (typeof value === "string" && value) next[key] = value;
        }
        // Filter berubah = kembali ke halaman 1.
        if (!("page" in changes)) delete next.page;
        if (next.sort === "nearest") delete next.sort;
        void router[mode]({ pathname: router.pathname, query: next }, undefined, { shallow: true, scroll: false });
    };

    // Pencarian: ketik bebas, URL diperbarui setelah jeda (replace agar riwayat tidak penuh).
    const [searchInput, setSearchInput] = useState(filters.search);
    useEffect(() => setSearchInput(filters.search), [filters.search]);
    useEffect(() => {
        const value = searchInput.trim();
        if (value === filters.search) return;
        const id = setTimeout(() => updateQuery({ search: value }, "replace"), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput]);

    const hasFilter = Boolean(filters.search || filters.cityId || filters.genreId || filters.dateFrom || filters.dateTo || filters.sort !== "nearest");

    return {
        isReady: router.isReady,
        filters,
        page,
        dateError,
        events,
        searchInput,
        setSearchInput,
        hasFilter,
        setFilter: (key: FilterKey, value: string) => updateQuery({ [key]: value }),
        setPage: (value: number) => {
            updateQuery({ page: value > 1 ? String(value) : "" });
            window.scrollTo({ top: 0, behavior: "smooth" });
        },
        resetFilters: () => {
            setSearchInput("");
            void router.push({ pathname: router.pathname }, undefined, { shallow: true, scroll: false });
        },
    };
};

export default useHome;
