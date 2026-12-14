import Image from "next/image";
import { useState } from "react";
import { FiImage } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { isCloudinaryUrl } from "@/utils/image";

interface PropTypes {
    src?: string | null;
    alt: string;
    sizes: string;
    className?: string;
    priority?: boolean;
}

// Gambar Cloudinary lewat next/image. URL lain, gambar rusak, atau kosong diganti placeholder.
const PosterImage = (props: PropTypes) => {
    const { src, alt, sizes, className, priority } = props;
    const [failed, setFailed] = useState(false);

    if (!isCloudinaryUrl(src) || failed) {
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
            onError={() => setFailed(true)}
            className={cn("object-cover", className)}
        />
    );
};

export default PosterImage;
