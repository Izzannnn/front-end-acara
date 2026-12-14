import DashboardLayout from "@/components/layouts/DashboardLayout";
import Categories from "@/components/views/Admin/Categories";

const AdminCategoriesPage = () => {
    return (
        <DashboardLayout title="Kategori" description="Genre, kota, dan artis/band">
            <Categories />
        </DashboardLayout>
    )
}

export default AdminCategoriesPage
