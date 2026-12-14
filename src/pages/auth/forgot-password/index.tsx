import AuthLayout from "@/components/layouts/AuthLayout";
import EmailRequest from "@/components/views/Auth/EmailRequest";
import authServices from "@/services/auth.service";

const ForgotPasswordPage = () => {
    return (
        <AuthLayout title="TixLy | Lupa Password">
            <EmailRequest
                title="Lupa Password"
                description="Masukkan email akunmu. Kami kirim tautan untuk membuat password baru."
                submitLabel="Kirim Tautan Reset"
                request={authServices.forgotPassword}
            />
        </AuthLayout>
    )
}

export default ForgotPasswordPage
