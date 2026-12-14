import { useState } from "react"
import * as yup from "yup"
import {useForm} from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import { IRegister } from "@/types/Auth"
import authServices from "@/services/auth.service"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/router"
import { getErrorMessage } from "@/utils/error"

const registerSchema = yup.object().shape({
    fullname: yup.string().required("Please input your Fullname"),
    username: yup.string().required("Please input your Username"),
    email: yup.string().email("Email format not valid").required("Please input your Email"),
    // Sama dengan aturan backend: minimal 6 karakter, ada huruf besar dan angka.
    password: yup.string().min(6, "Minimal 6 karakter")
        .matches(/[A-Z]/, "Minimal satu huruf besar")
        .matches(/\d/, "Minimal satu angka")
        .required("Please input your Password"),
    confirmPassword: yup.string().oneOf([yup.ref("password"), ""], "Password not match").required("Please input your Password Confirmation"),
})

const useRegister = () => {
    const router = useRouter();
    const [visiblePassword, setVisiblePassword] = useState({
        password: false,
        confirmPassword: false,
    });

    const handleVisiblePassword = (key: "password" | "confirmPassword") => {
        setVisiblePassword({
            ...visiblePassword,
            [key]: !visiblePassword[key],
        })
    };

    const {control, handleSubmit, formState: {errors}, reset, setError} = useForm({
        resolver: yupResolver(registerSchema)
    })

    const registerService = async(payload: IRegister) => {
        const result = await authServices.register(payload)
        return result
    }

    const {mutate: mutateRegister, isPending: isPendingRegister} = useMutation({
        mutationFn: registerService,
        onError(error){
            setError("root", {
                message: getErrorMessage(error),
            })
        },
        onSuccess: () => {
           router.push("/auth/register/success");
            reset();
        }
    });

    const handleRegister = (data : IRegister) => {
        mutateRegister(data)
    }

    return { 
        visiblePassword,
        handleVisiblePassword,
        control,
        handleSubmit,
        handleRegister,
        isPendingRegister,
        errors
    }
}

export default useRegister