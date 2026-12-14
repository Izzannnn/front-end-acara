import toast from "react-hot-toast";
import { FaWhatsapp } from "react-icons/fa6";
import { FiLink } from "react-icons/fi";

interface PropTypes {
    title: string;
}

const iconButton =
    "grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-lg hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

const ShareButtons = (props: PropTypes) => {
    const { title } = props;
    const url = () => window.location.href.split("#")[0];

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url());
            toast.success("Tautan disalin.");
        } catch {
            toast.error("Gagal menyalin tautan.");
        }
    };

    return (
        <>
            <button type="button" onClick={() => void copy()} aria-label="Salin tautan acara" className={iconButton}>
                <FiLink aria-hidden="true" />
            </button>
            <button
                type="button"
                onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`, "_blank", "noopener,noreferrer")}
                aria-label="Bagikan ke WhatsApp"
                className={iconButton}
            >
                <FaWhatsapp aria-hidden="true" />
            </button>
        </>
    );
};

export default ShareButtons;
