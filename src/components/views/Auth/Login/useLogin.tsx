import { useState } from "react"
import * as yup from "yup"
import {useForm} from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { ILogin, UserExtended } from "@/types/Auth"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/router"
import { getSession, signIn } from "next-auth/react"
import { resetClientState } from "@/libs/auth/client-state"
import { AUTH_ERROR } from "@/utils/auth-errors"
import { homeForRole } from "@/utils/redirect"

const loginSchema = yup.object().shape({
    identifier: yup.string().required("Masukkan username atau email"),
    password: yup.string().required("Masukkan password"),
   })

const useLogin = () => {
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(false)
    const toggleVisibility = () => setIsVisible(!isVisible);

    const {control, handleSubmit, formState: {errors}, reset, setError} = useForm({
        resolver: yupResolver(loginSchema)
    })

    const loginrService = async(payload: ILogin) => {
        const result = await signIn("credentials", {
            ...payload,
            redirect: false,
        })
        // result.error berisi kode/pesan yang dilempar authorize() (lihat utils/auth-errors).
        if(!result?.ok || result?.error){
            throw new Error(result?.error || AUTH_ERROR.INVALID_CREDENTIALS)
        }
        // Akun baru: buang cache dan token akun sebelumnya.
        resetClientState();
        const session = await getSession();
        return homeForRole((session?.user as UserExtended | undefined)?.role, router.query.callbackUrl);
    }

    const {mutate: mutateLogin, isPending: isPendingLogin} = useMutation({
        mutationFn: loginrService,
        onError(error){
            setError("root", {
                message: error.message,
            })
        },
        onSuccess: (destination) => {
           void router.replace(destination);
            reset();
        }
    });

    const handleLogin = (data : ILogin) => {
        mutateLogin(data)
    }

    return { 
        isVisible,
        toggleVisibility,
        control,
        handleSubmit,
        handleLogin,
        isPendingLogin,
        errors
    }
}

export default useLogin
