import Image from "next/image";
import { useState } from "react";
import { FiImage } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface PropTypes {
    src?: string | null;
    alt: string;
    sizes: string;
    className?: string;
    priority?: boolean;
}

const CLOUDINARY = /^https:\/\/res\.cloudinary\.com\//;

// Gambar Cloudinary lewat next/image. URL lain (data lama/tes) ditampilkan tanpa optimasi;
// gambar rusak atau kosong diganti placeholder.
const PosterImage = (props: PropTypes) => {
    const { src, alt, sizes, className, priority } = props;
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className={cn("grid h-full w-full place-items-center bg-sand text-3xl text-[#B5A797]", className)} role="img" aria-label={alt}>
                <FiImage aria-hidden="true" />
            </div>
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            unoptimized={!CLOUDINARY.test(src)}
            onError={() => setFailed(true)}
            className={cn("object-cover", className)}
        />
    );
};

export default PosterImage;
