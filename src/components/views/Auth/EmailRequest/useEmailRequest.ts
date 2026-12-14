import { yupResolver } from "@hookform/resolvers/yup"
import { useMutation } from "@tanstack/react-query"
import { AxiosResponse } from "axios"
import { useForm } from "react-hook-form"
import * as yup from "yup"
import { IEmailRequest } from "@/types/Auth"
import { getErrorMessage } from "@/utils/error"

const emailSchema = yup.object().shape({
    email: yup.string().trim().email("Format email tidak valid").required("Masukkan email"),
})

// Lupa password dan kirim ulang aktivasi: backend selalu membalas pesan netral,
// jadi UI hanya menampilkan pesan itu (tidak membocorkan apakah email terdaftar).
const useEmailRequest = (request: (payload: IEmailRequest) => Promise<AxiosResponse>) => {
    const { control, handleSubmit, formState: { errors }, setError } = useForm({
        resolver: yupResolver(emailSchema),
    })

    const { mutate, isPending, data } = useMutation({
        mutationFn: async (payload: IEmailRequest) => {
            const result = await request(payload)
            return (result.data?.message as string) || "Permintaan terkirim. Cek email kamu."
        },
        onError(error) {
            setError("root", { message: getErrorMessage(error) })
        },
    })

    return {
        control,
        errors,
        isPending,
        sentMessage: data,
        handleSubmit: handleSubmit((values) => mutate(values)),
    }
}

export default useEmailRequest
