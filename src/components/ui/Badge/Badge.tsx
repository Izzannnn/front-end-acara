import { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { BadgeTone } from "@/utils/event";

interface PropTypes {
    children: ReactNode;
    tone?: BadgeTone;
    className?: string;
}

const TONE_CLASS: Record<BadgeTone, string> = {
    brand: "bg-brand text-ink",
    warning: "bg-[#FFE3B3] text-[#7A4300]",
    danger: "bg-[#FFD9D6] text-[#9B1C12]",
    neutral: "bg-sand text-[#5C5045]",
};

const Badge = (props: PropTypes) => {
    const { children, tone = "neutral", className } = props;
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-lg border border-ink/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                TONE_CLASS[tone],
                className,
            )}
        >
            {children}
        </span>
    );
};

export default Badge;
