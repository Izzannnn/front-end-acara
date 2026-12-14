import DashboardLayout from "@/components/layouts/DashboardLayout";
import EventForm from "@/components/views/Admin/EventForm";

const AdminEventCreatePage = () => {
    return (
        <DashboardLayout title="Buat Acara" description="Acara baru disimpan sebagai draft">
            <EventForm />
        </DashboardLayout>
    )
}

export default AdminEventCreatePage
