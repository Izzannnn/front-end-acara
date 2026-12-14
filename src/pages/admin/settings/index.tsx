import DashboardLayout from "@/components/layouts/DashboardLayout";
import Settings from "@/components/views/Admin/Settings";

const AdminSettingsPage = () => {
    return (
        <DashboardLayout title="Pengaturan" description="Aturan transaksi dan akun admin">
            <Settings />
        </DashboardLayout>
    )
}

export default AdminSettingsPage
