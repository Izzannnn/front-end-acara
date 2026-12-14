import DashboardLayout from "@/components/layouts/DashboardLayout";
import Users from "@/components/views/Admin/Users";

const AdminUsersPage = () => {
    return (
        <DashboardLayout title="Kelola Pengguna" description="Daftar member dan status akun">
            <Users />
        </DashboardLayout>
    )
}

export default AdminUsersPage
