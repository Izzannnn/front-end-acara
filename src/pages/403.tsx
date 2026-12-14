import PublicLayout from "@/components/layouts/PublicLayout";
import StatusPage from "@/components/views/StatusPage";

const ErrorPage403 = () => (
    <PublicLayout title="TixLy | Kamu tidak punya akses">
        <StatusPage code="403" title="Kamu tidak punya akses" text="Halaman ini khusus admin. Masuk dengan akun yang berhak, atau kembali ke beranda." />
    </PublicLayout>
);

export default ErrorPage403;
