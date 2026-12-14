import { Button, Card, CardBody, Input } from "@nextui-org/react"
import Link from "next/link"
import { useState } from "react"
import { Controller } from "react-hook-form"
import { FaEye, FaEyeSlash } from "react-icons/fa6"
import Logo from "@/components/commons/Logo"
import useResetPassword from "./useResetPassword"

const ResetPassword = () => {
    const { token, isReady, control, errors, isPending, handleSubmit } = useResetPassword()
    const [isVisible, setIsVisible] = useState(false)

    const toggle = (
        <button type="button" className="focus:outline-none" onClick={() => setIsVisible(!isVisible)} aria-label={isVisible ? "Sembunyikan password" : "Tampilkan password"}>
            {isVisible ? <FaEye className="pointer-events-none text-xl text-default-400" /> : <FaEyeSlash className="pointer-events-none text-xl text-default-400" />}
        </button>
    )

    return (
        <div className="flex w-full flex-col items-center gap-8">
            <Logo />
            <Card className="w-full max-w-[400px]">
                <CardBody className="p-6 sm:p-8">
                    <h1 className="text-2xl font-bold text-[#FB7221]">Reset Password</h1>
                    {isReady && !token ? (
                        <p role="alert" className="mt-4 text-small">
                            Tautan reset tidak valid. Minta tautan baru di halaman{" "}
                            <Link href="/auth/forgot-password" className="font-semibold text-[#fb7121e0]">lupa password</Link>.
                        </p>
                    ) : (
                        <>
                            <p className="mb-4 mt-2 text-small">Buat password baru untuk akunmu.</p>
                            {errors.root && (
                                <p role="alert" className="mb-2 text-small font-medium text-danger">
                                    {errors.root.message}{" "}
                                    <Link href="/auth/forgot-password" className="font-semibold text-ink underline">Minta tautan baru</Link>
                                </p>
                            )}
                            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                                {(["password", "confirmPassword"] as const).map((name) => (
                                    <Controller
                                        key={name}
                                        name={name}
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                type={isVisible ? "text" : "password"}
                                                label={name === "password" ? "Password baru" : "Ulangi password baru"}
                                                variant="bordered"
                                                autoComplete="new-password"
                                                isInvalid={errors[name] !== undefined}
                                                errorMessage={errors[name]?.message}
                                                endContent={toggle}
                                            />
                                        )}
                                    />
                                ))}
                                <Button color="warning" className="text-white" size="lg" type="submit" isLoading={isPending} isDisabled={isPending || !token}>
                                    Simpan Password
                                </Button>
                            </form>
                        </>
                    )}
                </CardBody>
            </Card>
        </div>
    )
}

export default ResetPassword
