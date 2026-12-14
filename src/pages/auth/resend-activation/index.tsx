import AuthLayout from "@/components/layouts/AuthLayout";
import EmailRequest from "@/components/views/Auth/EmailRequest";
import authServices from "@/services/auth.service";

const ResendActivationPage = () => {
    return (
        <AuthLayout title="TixLy | Kirim Ulang Aktivasi">
            <EmailRequest
                title="Kirim Ulang Aktivasi"
                description="Masukkan email yang dipakai saat daftar. Kami kirim ulang tautan aktivasi."
                submitLabel="Kirim Ulang"
                request={authServices.resendActivation}
            />
        </AuthLayout>
    )
}

export default ResendActivationPage
