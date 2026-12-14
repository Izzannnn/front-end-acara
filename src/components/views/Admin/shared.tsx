import { Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import useViewer from "@/hooks/useViewer";
import adminServices from "@/services/admin.service";
import { BadgeTone } from "@/utils/event";
import { formatEventDate } from "@/utils/format";

export { rangeError, rangeParams } from "@/utils/admin";

export const ORDER_STATUS: Record<string, { label: string; tone: BadgeTone }> = {
    paid: { label: "Lunas", tone: "brand" },
    pending: { label: "Pending", tone: "warning" },
    expired: { label: "Kedaluwarsa", tone: "neutral" },
    failed: { label: "Gagal", tone: "danger" },
};

export const num = (n: number) => n.toLocaleString("id-ID");
export const shortRupiah = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} M` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n));
// key: "YYYY-MM-DD" (harian) atau "YYYY-MM" (bulanan), WIB dari backend.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const axisLabel = (key: string) => {
    const [y, m, d] = key.split("-");
    return d ? `${Number(d)} ${MONTHS[Number(m) - 1]}` : `${MONTHS[Number(m) - 1]} ${y.slice(2)}`;
};

export const Stat = ({ label, value, warn }: { label: string; value: string; warn?: boolean }) => (
    <Card calm className={`p-4 ${warn ? "border-warning bg-warning-50" : ""}`}>
        <p className="text-xs font-medium text-[#6F6256]">{label}</p>
        <p className="mt-1 font-display text-2xl font-bold">{value}</p>
    </Card>
);

export const useDebouncedValue = (value: string, ms = 400) => {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value.trim()), ms);
        return () => clearTimeout(id);
    }, [value, ms]);
    return debounced;
};

interface EventPickerProps {
    value: string;
    onChange: (id: string) => void;
    label: string;
    emptyLabel?: string;
    statuses?: string[];
    isInvalid?: boolean;
    errorMessage?: string;
    className?: string;
}

// shortcut: memuat 100 acara terbaru saja; ganti ke pencarian (autocomplete) bila acara lebih dari 100.
export const EventPicker = (props: EventPickerProps) => {
    const { value, onChange, label, emptyLabel, statuses, isInvalid, errorMessage, className } = props;
    const { isReady } = useViewer();
    const events = useQuery({
        queryKey: ["admin", "events", "options"],
        queryFn: async () => (await adminServices.events({ page: 1, limit: 100 })).data.data,
        enabled: isReady,
        staleTime: 60_000,
    });
    const options = (events.data ?? []).filter((e) => !statuses || statuses.includes(e.status));
    const items = [...(emptyLabel ? [{ key: "", label: emptyLabel }] : []), ...options.map((e) => ({ key: e._id, label: `${e.title} · ${formatEventDate(e.startAt, e.timezone)}` }))];

    return (
        <Select
            label={label}
            variant="bordered"
            items={items}
            selectedKeys={value || emptyLabel ? [value] : []}
            onChange={(e) => onChange(e.target.value)}
            isLoading={events.isPending}
            isInvalid={isInvalid || events.isError}
            errorMessage={events.isError ? "Gagal memuat daftar acara." : errorMessage}
            disallowEmptySelection={Boolean(emptyLabel)}
            className={className}
        >
            {(item) => <SelectItem key={item.key}>{item.label}</SelectItem>}
        </Select>
    );
};
