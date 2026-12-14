import { Input as NextUIInput, InputProps } from "@nextui-org/react";
import { forwardRef } from "react";

// Input NextUI bergaya TixLy: outline tegas, fokus oranye.
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
    <NextUIInput
        ref={ref}
        variant="bordered"
        radius="lg"
        classNames={{
            inputWrapper:
                "border-2 border-ink/20 bg-white data-[hover=true]:border-ink/50 group-data-[focus=true]:border-brand",
        }}
        {...props}
    />
));

Input.displayName = "Input";

export default Input;
