import DashboardLayout from "@/components/layouts/DashboardLayout";
import ComingSoon from "@/components/views/ComingSoon";

// Sementara: menampung menu admin yang belum dibuat (W5a/W5b). Hapus setelah semua halaman admin ada.
const AdminComingSoonPage = () => {
    return (
        <DashboardLayout title="Segera Hadir">
            <ComingSoon stage="W5" />
        </DashboardLayout>
    )
}

export default AdminComingSoonPage
