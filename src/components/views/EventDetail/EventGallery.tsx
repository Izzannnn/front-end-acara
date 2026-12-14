import { Modal, ModalBody, ModalContent } from "@nextui-org/react";
import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";

interface PropTypes {
    images: string[];
    title: string;
}

// Galeri dengan lightbox (NextUI Modal: fokus terkunci, Esc menutup).
const EventGallery = (props: PropTypes) => {
    const { images, title } = props;
    const [index, setIndex] = useState<number | null>(null);
    const move = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + images.length) % images.length));

    return (
        <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((src, i) => (
                    <button
                        key={src}
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-label={`Buka foto ${i + 1} dari ${images.length}`}
                        className="relative aspect-square overflow-hidden rounded-xl border-2 border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                        <PosterImage src={src} alt={`Galeri ${title} ${i + 1}`} sizes="(min-width: 640px) 33vw, 50vw" />
                    </button>
                ))}
            </div>
            <Modal isOpen={index !== null} onClose={() => setIndex(null)} size="4xl" placement="center" backdrop="blur">
                <ModalContent className="bg-ink">
                    <ModalBody
                        className="p-2"
                        onKeyDown={(e) => {
                            if (e.key === "ArrowRight") move(1);
                            if (e.key === "ArrowLeft") move(-1);
                        }}
                    >
                        {index !== null && (
                            <div className="relative aspect-[4/3] w-full">
                                <PosterImage src={images[index]} alt={`Galeri ${title} ${index + 1}`} sizes="90vw" className="object-contain" />
                            </div>
                        )}
                        {images.length > 1 && (
                            <div className="flex items-center justify-between px-2 pb-2 text-cream">
                                <button type="button" onClick={() => move(-1)} aria-label="Foto sebelumnya" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                                    <FiChevronLeft aria-hidden="true" />
                                </button>
                                <span className="text-sm">{(index ?? 0) + 1} / {images.length}</span>
                                <button type="button" onClick={() => move(1)} aria-label="Foto berikutnya" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                                    <FiChevronRight aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
};

export default EventGallery;
