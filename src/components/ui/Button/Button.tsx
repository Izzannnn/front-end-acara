import { Button as NextUIButton, ButtonProps } from "@nextui-org/react";
import { forwardRef } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface PropTypes extends Omit<ButtonProps, "variant" | "color"> {
    variant?: Variant;
    // Panel admin: tanpa bayangan keras.
    calm?: boolean;
}

const VARIANT_CLASS: Record<Variant, string> = {
    primary: "bg-brand text-ink",
    secondary: "bg-white text-ink data-[hover=true]:bg-brand-soft",
    danger: "bg-danger text-white",
    ghost: "border-transparent bg-transparent text-ink shadow-none data-[hover=true]:bg-sand",
};

const HARD =
    "border-2 border-ink shadow-hard transition-[transform,box-shadow,background-color] data-[hover=true]:-translate-x-0.5 data-[hover=true]:-translate-y-0.5 data-[hover=true]:shadow-hard-lg data-[pressed=true]:translate-x-[3px] data-[pressed=true]:translate-y-[3px] data-[pressed=true]:shadow-none";
const CALM = "border border-ink/15 shadow-calm";

const Button = forwardRef<HTMLButtonElement, PropTypes>((props, ref) => {
    const { variant = "primary", calm = false, className, ...rest } = props;
    return (
        <NextUIButton
            ref={ref}
            radius="lg"
            className={cn(
                "font-display font-bold data-[hover=true]:opacity-100 data-[disabled=true]:opacity-50",
                variant !== "ghost" && (calm ? CALM : HARD),
                VARIANT_CLASS[variant],
                className,
            )}
            {...rest}
        />
    );
});

Button.displayName = "Button";

export default Button;
