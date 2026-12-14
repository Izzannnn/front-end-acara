import DashboardLayout from "@/components/layouts/DashboardLayout";
import Scan from "@/components/views/Admin/Scan";

const AdminScanPage = () => {
    return (
        <DashboardLayout title="Scan QR" description="Validasi tiket di pintu masuk">
            <Scan />
        </DashboardLayout>
    )
}

export default AdminScanPage
