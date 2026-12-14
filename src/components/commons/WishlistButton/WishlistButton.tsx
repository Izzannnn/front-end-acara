import { FaHeart, FaRegHeart } from "react-icons/fa6";
import useWishlistToggle from "@/hooks/useWishlistToggle";
import { cn } from "@/utils/cn";

interface PropTypes {
    eventId: string;
    eventTitle: string;
    isWishlisted?: boolean;
    className?: string;
    onChange?: (liked: boolean) => void;
}

const WishlistButton = (props: PropTypes) => {
    const { eventId, eventTitle, isWishlisted, className, onChange } = props;
    const { liked, toggle, isPending, isVisible } = useWishlistToggle(eventId, isWishlisted, onChange);
    if (!isVisible) return null;

    return (
        <button
            type="button"
            onClick={(e) => {
                // Tombol di dalam kartu yang bisa diklik: jangan ikut membuka detail.
                e.preventDefault();
                e.stopPropagation();
                toggle();
            }}
            aria-pressed={liked}
            aria-label={liked ? `Hapus ${eventTitle} dari wishlist` : `Simpan ${eventTitle} ke wishlist`}
            aria-busy={isPending}
            className={cn(
                "grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-lg transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                liked ? "text-danger" : "text-ink",
                className,
            )}
        >
            {liked ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
        </button>
    );
};

export default WishlistButton;
