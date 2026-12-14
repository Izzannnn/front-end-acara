import { Chip, Pagination, Select, SelectItem } from "@nextui-org/react";
import { FiRotateCcw, FiSearch } from "react-icons/fi";
import EventCard, { EventCardSkeleton } from "@/components/commons/EventCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import { useCities, useGenres } from "@/hooks/useEventQueries";
import { getErrorMessage } from "@/utils/error";
import FeaturedCarousel from "./FeaturedCarousel";
import useHome, { SEARCH_MAX_LENGTH, SORT_OPTIONS } from "./useHome";

const dateInputClass =
    "h-12 w-full rounded-xl border-2 border-ink/20 bg-white px-3 text-sm text-ink focus:border-brand focus:outline-none";

const Home = () => {
    const { filters, page, dateError, events, searchInput, setSearchInput, hasFilter, setFilter, setPage, resetFilters } = useHome();
    const genres = useGenres();
    const cities = useCities();
    const list = events.data?.data ?? [];
    const pagination = events.data?.pagination;

    return (
        <>
            <FeaturedCarousel />

            <section aria-labelledby="events-title">
                <h1 id="events-title" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Cari acara <span className="text-brand">musik</span>
                </h1>

                <div className="mt-5 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
                    <Input
                        aria-label="Cari nama acara atau artis"
                        placeholder="Cari nama acara atau artis"
                        value={searchInput}
                        onValueChange={setSearchInput}
                        maxLength={SEARCH_MAX_LENGTH}
                        isClearable
                        onClear={() => setSearchInput("")}
                        startContent={<FiSearch aria-hidden="true" className="text-[#8A7D70]" />}
                    />
                    <Select
                        aria-label="Kota"
                        placeholder="Semua kota"
                        variant="bordered"
                        radius="lg"
                        selectedKeys={filters.cityId ? [filters.cityId] : []}
                        onSelectionChange={(keys) => setFilter("cityId", String(Array.from(keys)[0] ?? ""))}
                        isLoading={cities.isLoading}
                        classNames={{ trigger: "h-12 border-2 border-ink/20 bg-white data-[hover=true]:border-ink/50" }}
                    >
                        {(cities.data ?? []).map((city) => (
                            <SelectItem key={city._id}>{city.name}</SelectItem>
                        ))}
                    </Select>
                    <Select
                        aria-label="Urutkan"
                        variant="bordered"
                        radius="lg"
                        disallowEmptySelection
                        selectedKeys={[filters.sort]}
                        onSelectionChange={(keys) => setFilter("sort", String(Array.from(keys)[0] ?? "nearest"))}
                        classNames={{ trigger: "h-12 border-2 border-ink/20 bg-white data-[hover=true]:border-ink/50" }}
                    >
                        {SORT_OPTIONS.map((option) => (
                            <SelectItem key={option.key}>{option.label}</SelectItem>
                        ))}
                    </Select>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
                    <label className="text-xs font-semibold text-[#6F6256]">
                        Dari tanggal
                        <input
                            type="date"
                            className={dateInputClass}
                            value={filters.dateFrom}
                            max={filters.dateTo || undefined}
                            onChange={(e) => setFilter("dateFrom", e.target.value)}
                        />
                    </label>
                    <label className="text-xs font-semibold text-[#6F6256]">
                        Sampai tanggal
                        <input
                            type="date"
                            className={dateInputClass}
                            value={filters.dateTo}
                            min={filters.dateFrom || undefined}
                            onChange={(e) => setFilter("dateTo", e.target.value)}
                        />
                    </label>
                </div>
                {dateError && <p role="alert" className="mt-2 text-sm text-danger">{dateError}</p>}

                <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Genre">
                    {genres.isError && <span className="text-xs text-[#8A7D70]">Genre gagal dimuat.</span>}
                    {(genres.data ?? []).map((genre) => {
                        const active = filters.genreId === genre._id;
                        return (
                            <Chip
                                key={genre._id}
                                as="button"
                                aria-pressed={active}
                                onClick={() => setFilter("genreId", active ? "" : genre._id)}
                                variant="bordered"
                                classNames={{
                                    base: active ? "border-2 border-ink bg-brand" : "border-2 border-ink/20 bg-white hover:border-ink/50",
                                    content: "font-semibold text-ink",
                                }}
                            >
                                {genre.name}
                            </Chip>
                        );
                    })}
                    {hasFilter && (
                        <Button variant="ghost" size="sm" onPress={resetFilters} startContent={<FiRotateCcw aria-hidden="true" />}>
                            Reset filter
                        </Button>
                    )}
                </div>

                <div className="mt-6" aria-live="polite" aria-busy={events.isFetching}>
                    {events.isError ? (
                        <ErrorState message={getErrorMessage(events.error, "Gagal memuat acara.")} onRetry={() => void events.refetch()} />
                    ) : events.isPending ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {Array.from({ length: 8 }, (_, i) => <EventCardSkeleton key={i} />)}
                        </div>
                    ) : list.length === 0 ? (
                        <EmptyState
                            title="Belum ada acara yang cocok"
                            description={hasFilter ? "Coba ubah kata kunci atau filter." : "Acara baru akan segera hadir."}
                            action={hasFilter ? <Button variant="secondary" size="sm" onPress={resetFilters}>Reset filter</Button> : undefined}
                        />
                    ) : (
                        <div className={events.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
                            <p className="mb-3 text-sm text-[#6F6256]">{pagination?.total ?? list.length} acara</p>
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {list.map((event, i) => <EventCard key={event._id} event={event} priority={i < 2} />)}
                            </div>
                        </div>
                    )}
                </div>

                {pagination && pagination.totalPages > 1 && (
                    <div className="mt-8 flex justify-center">
                        <Pagination
                            total={pagination.totalPages}
                            page={Math.min(page, pagination.totalPages)}
                            onChange={setPage}
                            showControls
                            classNames={{ cursor: "border-2 border-ink bg-brand font-bold text-ink" }}
                        />
                    </div>
                )}
            </section>
        </>
    );
};

export default Home;
