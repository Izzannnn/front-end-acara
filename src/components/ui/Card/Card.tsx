import { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

interface PropTypes extends HTMLAttributes<HTMLDivElement> {
    calm?: boolean;
}

const Card = (props: PropTypes) => {
    const { calm = false, className, ...rest } = props;
    return (
        <div
            className={cn(
                "rounded-2xl bg-white",
                calm ? "border border-[#E9DDCF] shadow-calm" : "border-2 border-ink shadow-hard",
                className,
            )}
            {...rest}
        />
    );
};

export default Card;
