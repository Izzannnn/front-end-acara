import { FiAlertTriangle } from "react-icons/fi";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";

interface PropTypes {
    message?: string;
    onRetry?: () => void;
    className?: string;
}

const ErrorState = (props: PropTypes) => {
    const { message = "Gagal memuat data.", onRetry, className } = props;
    return (
        <div role="alert" className={cn("flex flex-col items-center gap-3 px-4 py-12 text-center", className)}>
            <FiAlertTriangle className="text-4xl text-danger" aria-hidden="true" />
            <p className="max-w-sm text-sm text-ink">{message}</p>
            {onRetry && (
                <Button variant="secondary" size="sm" onPress={onRetry}>
                    Coba lagi
                </Button>
            )}
        </div>
    );
};

export default ErrorState;
