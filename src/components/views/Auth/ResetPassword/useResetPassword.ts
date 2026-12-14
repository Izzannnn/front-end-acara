import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/router"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import * as yup from "yup"
import authServices from "@/services/auth.service"
import { getErrorMessage } from "@/utils/error"

const resetSchema = yup.object().shape({
    password: yup.string().min(6, "Minimal 6 karakter")
        .matches(/[A-Z]/, "Minimal satu huruf besar")
        .matches(/\d/, "Minimal satu angka")
        .required("Masukkan password baru"),
    confirmPassword: yup.string().oneOf([yup.ref("password")], "Password tidak sama").required("Ulangi password baru"),
})

const useResetPassword = () => {
    const router = useRouter()
    const token = typeof router.query.token === "string" ? router.query.token : ""

    const { control, handleSubmit, formState: { errors }, setError } = useForm({
        resolver: yupResolver(resetSchema),
    })

    const { mutate, isPending } = useMutation({
        mutationFn: (values: { password: string; confirmPassword: string }) =>
            authServices.resetPassword({ token, ...values }),
        onError(error) {
            setError("root", { message: getErrorMessage(error) })
        },
        onSuccess() {
            toast.success("Password berhasil direset. Silakan login.")
            void router.replace("/auth/login")
        },
    })

    return {
        token,
        isReady: router.isReady,
        control,
        errors,
        isPending,
        handleSubmit: handleSubmit((values) => mutate(values)),
    }
}

export default useResetPassword
