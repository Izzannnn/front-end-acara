import PublicLayout from "@/components/layouts/PublicLayout";
import Home from "@/components/views/Home";

const HomePage = () => {
    return (
        <PublicLayout title="TixLy | Cari Acara Musik" description="Cari konser dan festival musik, lalu pesan tiketnya di TixLy.">
            <Home />
        </PublicLayout>
    )
}

export default HomePage
