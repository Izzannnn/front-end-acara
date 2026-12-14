import DashboardLayout from "@/components/layouts/DashboardLayout";
import Events from "@/components/views/Admin/Events";

const AdminEventsPage = () => {
    return (
        <DashboardLayout title="Kelola Tiket Acara" description="Daftar acara, status, dan penjualan">
            <Events />
        </DashboardLayout>
    )
}

export default AdminEventsPage
