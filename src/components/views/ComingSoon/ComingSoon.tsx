import { FiTool } from "react-icons/fi";
import EmptyState from "@/components/ui/EmptyState";

interface PropTypes {
    stage: string;
}

// Kerangka sementara untuk rute yang dikerjakan di tahap berikutnya (agar navigasi dan guard bisa dites).
const ComingSoon = (props: PropTypes) => (
    <EmptyState
        icon={<FiTool />}
        title="Halaman sedang disiapkan"
        description={`Isi halaman ini dikerjakan di tahap ${props.stage}.`}
    />
);

export default ComingSoon;
