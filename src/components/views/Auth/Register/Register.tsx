import { Button, Card, CardBody, Input, Spinner } from "@nextui-org/react"
import Image from "next/image"
import Link from "next/link"
import useRegister from "./useRegister"
import { FaEye ,FaEyeSlash } from "react-icons/fa6"
import { Controller } from "react-hook-form"
import { cn } from "@/utils/cn"

const Register = () => {
    const { visiblePassword, 
        handleVisiblePassword, 
        control, 
        handleSubmit, 
        handleRegister, 
        isPendingRegister, 
        errors } = useRegister()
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
                    <h2 className="text-2xl font-bold text-[#FB7221]">Create Account</h2>
                    <p className="text-small mb-4 mt-2">Have an account?&nbsp;
                        <Link href="/auth/login" className="font-semibold text-[#fb7121e0]">Login here</Link>
                    </p>
                    {errors.root && (
                        <p className="mb-2 font-medium text-danger">
                            {errors?.root?.message}
                        </p>
                    )}
                    <form className={cn("flex w-full max-w-80 flex-col", Object.keys(errors).length > 0 ? "gap-2" : "gap-4")} onSubmit={handleSubmit(handleRegister)}>

                        <Controller 
                        name="fullname" 
                        control={control}
                        render={({field}) => (  
                        <Input 
                        {...field}
                        type="text" 
                        label="Fullname" 
                        variant="bordered" 
                        autoComplete="off" 
                        isInvalid={errors.fullname !== undefined}
                        errorMessage={errors.fullname?.message}/>
                        )}/>

                        <Controller 
                        name="username" 
                        control={control}
                        render={({field}) => (  
                        <Input 
                        {...field}
                        type="text" 
                        label="Username" 
                        variant="bordered" 
                        autoComplete="off" 
                        isInvalid={errors.username !== undefined}
                        errorMessage={errors.username?.message}/>
                        )}/>

                        <Controller 
                        name="email" 
                        control={control}
                        render={({field}) => (  
                        <Input 
                        {...field}
                        type="email" 
                        label="Email" 
                        variant="bordered" 
                        autoComplete="off" 
                        isInvalid={errors.email !== undefined}
                        errorMessage={errors.email?.message}/>
                        )}/>

                        <Controller 
                        name="password" 
                        control={control}
                        render={({field}) => (  
                         <Input 
                         {...field}
                        type={visiblePassword.password ? "text" : "password"}
                        label="Password" 
                        variant="bordered" 
                        autoComplete="off"
                        isInvalid={errors.password !== undefined}
                        errorMessage={errors.password?.message}
                        endContent={
                        <button
                        className="focus:outline-none"
                        type="button"
                        onClick={() => handleVisiblePassword("password")}>
                            {visiblePassword.password ?
                             <FaEye className="text-xl text-default-400 pointer-events-none"/>: <FaEyeSlash className="text-xl text-default-400 pointer-events-none"/>}
                        </button>
                        } />
                        )}/>

                         <Controller 
                        name="confirmPassword" 
                        control={control}
                        render={({field}) => (  
                        <Input 
                        {...field}
                        type={visiblePassword.confirmPassword ? "text" : "password"}
                        label="Password Confirmation" 
                        variant="bordered" 
                        autoComplete="off"
                        isInvalid={errors.confirmPassword !== undefined}
                        errorMessage={errors.confirmPassword?.message}
                        endContent={
                        <button
                        className="focus:outline-none"
                        type="button"
                        onClick={() => handleVisiblePassword("confirmPassword")}>
                            {visiblePassword.confirmPassword ?
                             <FaEye className="text-xl text-default-400 pointer-events-none"/>: <FaEyeSlash className="text-xl text-default-400 pointer-events-none"/>}
                        </button>
                        } />
                        )}/>

                        
                     <Button color="warning"  className="text-white" size="lg" type="submit" isDisabled={isPendingRegister}>
                        {isPendingRegister ? (
                            <Spinner color="warning" size="sm"/>
                        ) : "Register"}
                    </Button>
                    </form>
                </CardBody>
            </Card>
        </div>
    )
}

export default Register