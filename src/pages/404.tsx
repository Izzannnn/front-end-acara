import PublicLayout from "@/components/layouts/PublicLayout";
import StatusPage from "@/components/views/StatusPage";

const ErrorPage404 = () => (
    <PublicLayout title="TixLy | Halaman tidak ditemukan">
        <StatusPage code="404" title="Halaman tidak ditemukan" text="Alamatnya mungkin salah, atau halaman sudah dipindahkan." />
    </PublicLayout>
);

export default ErrorPage404;
