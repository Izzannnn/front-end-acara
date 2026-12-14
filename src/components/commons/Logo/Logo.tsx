import Image from "next/image";
import Link from "next/link";

import { cn } from "@/utils/cn";

interface PropTypes {
  className?: string;
  href?: string;
}

const Logo = (props: PropTypes) => {
  const { className, href = "/" } = props;

  return (
    <Link
      href={href}
      aria-label="TixLy — Beranda"
      className={cn("inline-flex items-center", className)}
    >
      <Image src="/images/general/logo.png" alt="" width={73} height={44} priority className="h-11 w-auto" />
    </Link>
  );
};

export default Logo;
