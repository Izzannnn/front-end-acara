import DashboardLayout from "@/components/layouts/DashboardLayout";
import Finance from "@/components/views/Admin/Finance";

const AdminFinancePage = () => {
    return (
        <DashboardLayout title="Kelola Keuangan" description="Pendapatan dari order lunas">
            <Finance />
        </DashboardLayout>
    )
}

export default AdminFinancePage
