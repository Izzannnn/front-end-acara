import { useRouter } from "next/router";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import EventForm from "@/components/views/Admin/EventForm";

const AdminEventEditPage = () => {
    const { query, isReady } = useRouter();
    const id = typeof query.id === "string" ? query.id : "";
    return (
        <DashboardLayout title="Edit Acara" description="Data acara, jenis tiket, dan status penjualan">
            {isReady && id && <EventForm key={id} id={id} />}
        </DashboardLayout>
    )
}

export default AdminEventEditPage
