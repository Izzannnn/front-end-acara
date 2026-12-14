import DashboardLayout from "@/components/layouts/DashboardLayout";
import Transactions from "@/components/views/Admin/Transactions";

const AdminTransactionsPage = () => {
    return (
        <DashboardLayout title="Transaksi" description="Semua order pembeli (hanya baca)">
            <Transactions />
        </DashboardLayout>
    )
}

export default AdminTransactionsPage
