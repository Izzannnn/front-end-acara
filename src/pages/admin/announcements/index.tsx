import DashboardLayout from "@/components/layouts/DashboardLayout";
import Announcements from "@/components/views/Admin/Announcements";

const AdminAnnouncementsPage = () => {
    return (
        <DashboardLayout title="Pengumuman" description="Kirim notifikasi ke member">
            <Announcements />
        </DashboardLayout>
    )
}

export default AdminAnnouncementsPage
