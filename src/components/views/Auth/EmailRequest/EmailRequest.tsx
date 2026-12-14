import { Button, Card, CardBody, Input } from "@nextui-org/react"
import { AxiosResponse } from "axios"
import Link from "next/link"
import { Controller } from "react-hook-form"
import { FiMail } from "react-icons/fi"
import Logo from "@/components/commons/Logo"
import { IEmailRequest } from "@/types/Auth"
import useEmailRequest from "./useEmailRequest"

interface PropTypes {
    title: string;
    description: string;
    submitLabel: string;
    request: (payload: IEmailRequest) => Promise<AxiosResponse>;
}

// Form satu kolom email untuk lupa password dan kirim ulang aktivasi.
const EmailRequest = (props: PropTypes) => {
    const { title, description, submitLabel, request } = props
    const { control, errors, isPending, sentMessage, handleSubmit } = useEmailRequest(request)

    return (
        <div className="flex w-full flex-col items-center gap-8">
            <Logo />
            <Card className="w-full max-w-[400px]">
                <CardBody className="p-6 sm:p-8">
                    <h1 className="text-2xl font-bold text-[#FB7221]">{title}</h1>
                    {sentMessage ? (
                        <div role="status" className="mt-4 flex flex-col items-center gap-3 text-center">
                            <FiMail className="text-4xl text-[#FB7221]" aria-hidden="true" />
                            <p className="text-small">{sentMessage}</p>
                        </div>
                    ) : (
                        <>
                            <p className="mb-4 mt-2 text-small">{description}</p>
                            {errors.root && (
                                <p role="alert" className="mb-2 text-small font-medium text-danger">{errors.root.message}</p>
                            )}
                            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                                <Controller
                                    name="email"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            type="email"
                                            label="Email"
                                            variant="bordered"
                                            autoComplete="email"
                                            isInvalid={errors.email !== undefined}
                                            errorMessage={errors.email?.message}
                                        />
                                    )}
                                />
                                <Button color="warning" className="text-white" size="lg" type="submit" isLoading={isPending} isDisabled={isPending}>
                                    {submitLabel}
                                </Button>
                            </form>
                        </>
                    )}
                    <Link href="/auth/login" className="mt-4 text-center text-small font-semibold text-[#fb7121e0]">
                        Kembali ke Login
                    </Link>
                </CardBody>
            </Card>
        </div>
    )
}

export default EmailRequest
