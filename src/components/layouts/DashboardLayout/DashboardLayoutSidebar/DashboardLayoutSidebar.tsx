import { cn } from "@/utils/cn";
import Link from "next/link";
import { useRouter } from "next/router";
import { CiGlobe, CiLogout } from "react-icons/ci";
import Logo from "@/components/commons/Logo";
import { logout } from "@/libs/auth/client-state";

interface SidebarItem {
    key: string;
    label : string
    href : string
    icon: JSX.Element
}

interface PropTypes {
    sidebarItems : SidebarItem[];
    isOpen : boolean;
    onNavigate: () => void;
}

const itemClass = "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors [&>svg]:text-xl";

const DashboardLayoutSidebar = (props: PropTypes) => {
        const {sidebarItems, isOpen, onNavigate} = props;
        const router = useRouter()
    return (
        <aside className={cn("fixed z-50 flex h-screen w-full max-w-[280px] -translate-x-full flex-col justify-between border-r border-[#E9DDCF] bg-white px-4 py-6 transition-transform lg:relative lg:translate-x-0",
            {"translate-x-0" :isOpen}
        )}>
            <div className="min-h-0 overflow-y-auto">
                <div className="mb-6 px-2">
                    <Logo href="/admin/dashboard" />
                </div>
                <nav aria-label="Menu admin" className="flex flex-col gap-1">
                    {sidebarItems.map((item) => {
                        const active = router.pathname === item.href || router.pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                onClick={onNavigate}
                                aria-current={active ? "page" : undefined}
                                className={cn(itemClass, active ? "bg-brand text-ink" : "text-[#5C5045] hover:bg-sand")}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>
            <div className="flex flex-col gap-1 border-t border-[#E9DDCF] pt-4">
                <Link href="/home" className={cn(itemClass, "text-[#5C5045] hover:bg-sand")}>
                    <CiGlobe />
                    Kembali ke Website
                </Link>
                <button type="button" onClick={() => void logout()} className={cn(itemClass, "text-danger hover:bg-danger-50")}>
                    <CiLogout />
                    Keluar
                </button>
            </div>
        </aside>
    )
}

export default DashboardLayoutSidebar;
