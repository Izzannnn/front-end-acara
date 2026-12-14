import PublicLayout from "@/components/layouts/PublicLayout";
import StatusPage from "@/components/views/StatusPage";

const ErrorPage500 = () => (
    <PublicLayout title="TixLy | Terjadi kesalahan di server">
        <StatusPage code="500" title="Terjadi kesalahan di server" text="Coba muat ulang beberapa saat lagi." />
    </PublicLayout>
);

export default ErrorPage500;
