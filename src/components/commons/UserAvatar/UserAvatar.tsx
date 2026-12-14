import { Avatar } from "@nextui-org/react";
import { isCloudinaryUrl } from "@/utils/image";

interface PropTypes {
    name?: string;
    src?: string;
    className?: string;
}

// Backend memberi "user.jpg" (bukan URL) untuk akun tanpa foto: tampilkan inisial. Hanya URL Cloudinary yang dimuat.
export const avatarSrc = (src?: string) => (isCloudinaryUrl(src) ? src : undefined);

const UserAvatar = (props: PropTypes) => {
    const { name = "", src, className } = props;
    return (
        <Avatar
            src={avatarSrc(src)}
            name={name.trim().charAt(0).toUpperCase() || "?"}
            showFallback
            className={className}
            classNames={{ base: "border-2 border-ink bg-brand-soft", name: "font-display font-bold text-ink" }}
        />
    );
};

export default UserAvatar;
