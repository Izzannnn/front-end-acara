import { Button, Card, CardBody, Input, Spinner } from "@nextui-org/react"
import Image from "next/image"
import Link from "next/link"
import useLogin from "./useLogin"
import { FaEye ,FaEyeSlash } from "react-icons/fa6"
import { Controller } from "react-hook-form"
import { cn } from "@/utils/cn"
import AuthErrorMessage from "@/components/commons/AuthErrorMessage"

const Login = () => {
    const { isVisible, 
        toggleVisibility, 
        control, 
        handleSubmit, 
        handleLogin, 
        isPendingLogin, 
        errors } = useLogin()
    return (
        <div className="flex w-full flex-col lg:flex-row items-center justify-center gap-10 lg:gap-20">
            <div className="flex w-full lg:w-1/3 flex-col items-center justify-center gap-10">
                <Image
                    src="/images/general/logo.png"
                    alt="TixLy"
                    width={180}
                    height={109}
                />
                <Image
                    src="/images/illustrations/login.svg"
                    alt="login"
                    className="w-2/3 lg:w-full"
                    width={1024}
                    height={1024}
                />
            </div>
            <Card className="w-full max-w-[400px]">
                <CardBody className="p-6 sm:p-8">
                    <h2 className="text-2xl font-bold text-[#FB7221]">Login</h2>
                    <p className="text-small mb-4 mt-2">Don{"'"}t have an account?
                        <Link href="/auth/register" className="font-semibold text-[#fb7121e0]">Register here</Link>
                    </p>
                    <AuthErrorMessage code={errors.root?.message} />
                    <form className={cn("flex w-full max-w-80 flex-col", Object.keys(errors).length > 0 ? "gap-2" : "gap-4")} onSubmit={handleSubmit(handleLogin)}>

                        <Controller 
                        name="identifier" 
                        control={control}
                        render={({field}) => (  
                        <Input 
                        {...field}
                        type="text" 
                        label="Username / Email" 
                        variant="bordered" 
                        autoComplete="off" 
                        isInvalid={errors.identifier !== undefined}
                        errorMessage={errors.identifier?.message}/>
                        )}/>

                        <Controller 
                        name="password" 
                        control={control}
                        render={({field}) => (  
                         <Input 
                         {...field}
                        type={isVisible ? "text" : "password"}
                        label="Password" 
                        variant="bordered" 
                        autoComplete="off"
                        isInvalid={errors.password !== undefined}
                        errorMessage={errors.password?.message}
                        endContent={
                        <button
                        className="focus:outline-none"
                        type="button"
                        onClick={toggleVisibility}>
                            {isVisible ?
                             <FaEye className="text-xl text-default-400 pointer-events-none"/>: <FaEyeSlash className="text-xl text-default-400 pointer-events-none"/>}
                        </button>
                        } />
                        )}/> 
                        
                        <Link href="/auth/forgot-password" className="-mt-1 self-end text-small font-semibold text-[#fb7121e0]">Lupa password?</Link>

                     <Button color="warning"  className="text-white" size="lg" type="submit" isDisabled={isPendingLogin}>
                        {isPendingLogin ? (
                            <Spinner color="warning" size="sm"/>
                        ) : "Login"}
                    </Button>
                    </form>
                </CardBody>
            </Card>
        </div>
    )
}

export default Login