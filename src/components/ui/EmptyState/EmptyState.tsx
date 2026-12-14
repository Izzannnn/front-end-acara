import { ReactNode } from "react";
import { FiInbox } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface PropTypes {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
}

const EmptyState = (props: PropTypes) => {
    const { title, description, icon, action, className } = props;
    return (
        <div className={cn("flex flex-col items-center gap-3 px-4 py-12 text-center", className)}>
            <span className="text-4xl text-[#B5A797]" aria-hidden="true">
                {icon ?? <FiInbox />}
            </span>
            <p className="font-display text-lg font-bold text-ink">{title}</p>
            {description && <p className="max-w-sm text-sm text-[#6F6256]">{description}</p>}
            {action}
        </div>
    );
};

export default EmptyState;
