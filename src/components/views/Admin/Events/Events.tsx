import { Pagination, Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiPlus, FiSearch } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { getErrorMessage } from "@/utils/error";
import { formatEventDateTime, formatRupiah } from "@/utils/format";
import { adminEventBadge } from "./eventStatus";

const LIMIT = 15;
const STATUSES = [
    { key: "", label: "Semua status" },
    { key: "draft", label: "Draft" },
    { key: "published", label: "Published" },
    { key: "cancelled", label: "Dibatalkan" },
];

const Events = () => {
    const { isReady } = useViewer();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        const id = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 400);
        return () => clearTimeout(id);
    }, [searchInput]);

    const params = { page, limit: LIMIT, ...(search && { search }), ...(status && { status }) };
    const events = useQuery({
        queryKey: ["admin", "events", "list", params],
        queryFn: async () => (await adminServices.events(params)).data,
        enabled: isReady,
        placeholderData: (prev) => prev,
    });
    const items = events.data?.data ?? [];
    const totalPages = events.data?.pagination.totalPages ?? 1;

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Input aria-label="Cari acara" placeholder="Cari judul acara" startContent={<FiSearch aria-hidden="true" />} value={searchInput} onValueChange={setSearchInput} maxLength={100} isClearable onClear={() => setSearchInput("")} className="sm:max-w-xs" />
                <Select aria-label="Filter status" selectedKeys={[status]} onChange={(e) => { setStatus(e.target.value); setPage(1); }} variant="bordered" className="sm:max-w-[200px]" disallowEmptySelection>
                    {STATUSES.map((s) => <SelectItem key={s.key}>{s.label}</SelectItem>)}
                </Select>
                <Button calm as={Link} href="/admin/events/create" startContent={<FiPlus />} className="sm:ml-auto">Buat Acara</Button>
            </div>

            <Card calm className="overflow-x-auto">
                {events.isPending ? (
                    <div className="space-y-2 p-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
                ) : events.isError ? (
                    <ErrorState message={getErrorMessage(events.error, "Gagal memuat acara.")} onRetry={() => void events.refetch()} />
                ) : items.length === 0 ? (
                    <EmptyState title={search || status ? "Tidak ada acara yang cocok" : "Belum ada acara"} action={<Button calm as={Link} href="/admin/events/create">Buat Acara</Button>} />
                ) : (
                    <table className={`w-full min-w-[760px] text-left text-sm ${events.isPlaceholderData ? "opacity-60" : ""}`}>
                        <thead className="border-b border-ink/10 text-xs text-[#6F6256]">
                            <tr><th className="p-3">Acara</th><th>Jadwal</th><th>Harga mulai</th><th className="text-right">Terjual</th><th className="text-right">Like</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                            {items.map((e) => {
                                const badge = adminEventBadge(e);
                                return (
                                    <tr key={e._id} className="hover:bg-sand/40">
                                        <td className="p-3">
                                            <Link href={`/admin/events/${e._id}`} className="flex items-center gap-3 font-medium hover:text-brand">
                                                <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-ink/10"><PosterImage src={e.poster} alt="" sizes="56px" /></span>
                                                <span className="line-clamp-2">{e.title}</span>
                                            </Link>
                                        </td>
                                        <td className="text-xs">{formatEventDateTime(e.startAt, e.timezone)}<span className="block text-[#8A7D70]">{e.cityId?.name}</span></td>
                                        <td>{e.minPrice === null || e.minPrice === undefined ? "-" : formatRupiah(e.minPrice)}</td>
                                        <td className="text-right">{(e.totalSold ?? 0).toLocaleString("id-ID")}</td>
                                        <td className="text-right">{e.likeCount.toLocaleString("id-ID")}</td>
                                        <td className="p-3"><div className="flex flex-wrap gap-1"><Badge tone={badge.tone}>{badge.label}</Badge>{e.isFeatured && <Badge tone="neutral">Unggulan</Badge>}</div></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </Card>

            {totalPages > 1 && (
                <div className="flex justify-center">
                    <Pagination total={totalPages} page={Math.min(page, totalPages)} onChange={setPage} showControls />
                </div>
            )}
        </div>
    );
};

export default Events;
