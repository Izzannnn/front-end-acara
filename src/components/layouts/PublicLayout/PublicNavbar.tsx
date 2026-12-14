import {
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownTrigger,
    Navbar,
    NavbarBrand,
    NavbarContent,
    NavbarItem,
    NavbarMenu,
    NavbarMenuItem,
    NavbarMenuToggle,
} from "@nextui-org/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import Logo from "@/components/commons/Logo";
import NotificationBell from "@/components/commons/NotificationBell";
import UserAvatar from "@/components/commons/UserAvatar";
import Button from "@/components/ui/Button";
import useMe from "@/hooks/useMe";
import { logout } from "@/libs/auth/client-state";
import { SessionExtended, UserExtended } from "@/types/Auth";
import { cn } from "@/utils/cn";
import { GUEST_NAV, MEMBER_NAV } from "./PublicLayout.constants";

const isActive = (pathname: string, href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const PublicNavbar = () => {
    const router = useRouter();
    const { data, status } = useSession();
    const session = data as SessionExtended | null;
    const user = status === "authenticated" && !session?.expired ? (session?.user as UserExtended | undefined) : undefined;
    const isMember = Boolean(user && user.role !== "admin");
    const items = isMember ? MEMBER_NAV : GUEST_NAV;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    // Nama/foto/poin terbaru dari GET /auth/me; session login jadi cadangan selama memuat.
    const me = useMe().data;
    const fullname = me?.fullname ?? user?.fullname;
    const picture = me?.profilePicture ?? user?.profilePicture;
    const loginHref = `/auth/login?callbackUrl=${encodeURIComponent(router.asPath)}`;

    return (
        <Navbar
            isMenuOpen={isMenuOpen}
            onMenuOpenChange={setIsMenuOpen}
            maxWidth="xl"
            isBordered
            classNames={{
                base: "border-b-2 border-ink/10 bg-cream/90",
                item: "data-[active=true]:text-brand",
            }}
        >
            <NavbarContent justify="start" className="gap-3">
                <NavbarMenuToggle aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"} className="md:hidden" />
                <NavbarBrand>
                    <Logo href={isMember ? "/home" : "/"} />
                </NavbarBrand>
            </NavbarContent>

            <NavbarContent justify="center" className="hidden gap-6 md:flex">
                {items.map((item) => (
                    <NavbarItem key={item.href} isActive={isActive(router.pathname, item.href)}>
                        <Link
                            href={item.href}
                            className={cn(
                                "text-sm font-semibold transition-colors hover:text-brand",
                                isActive(router.pathname, item.href) ? "text-brand" : "text-ink",
                            )}
                        >
                            {item.label}
                        </Link>
                    </NavbarItem>
                ))}
            </NavbarContent>

            <NavbarContent justify="end" className="gap-2">
                {status === "loading" ? null : user ? (
                    <>
                        {isMember && (
                            <NavbarItem>
                                <NotificationBell />
                            </NavbarItem>
                        )}
                        <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                                <button type="button" aria-label="Menu akun" className="rounded-full">
                                    <UserAvatar name={fullname} src={picture} className="h-9 w-9" />
                                </button>
                            </DropdownTrigger>
                            <DropdownMenu
                                aria-label="Menu akun"
                                onAction={(key) => {
                                    if (key === "logout") void logout();
                                }}
                            >
                                <DropdownItem key="identity" isReadOnly textValue="Akun" className="cursor-default opacity-100">
                                    <p className="font-semibold">{fullname}</p>
                                    <p className="text-xs text-[#6F6256]">@{user.username}</p>
                                    {isMember && me && (
                                        <p className="mt-1 text-xs font-semibold text-brand">{me.points.toLocaleString("id-ID")} poin</p>
                                    )}
                                </DropdownItem>
                                {isMember ? (
                                    <DropdownItem key="profile" href="/profile">
                                        Profil
                                    </DropdownItem>
                                ) : (
                                    <DropdownItem key="admin" href="/admin/dashboard">
                                        Panel Admin
                                    </DropdownItem>
                                )}
                                {isMember ? (
                                    <DropdownItem key="password" href="/profile#password">
                                        Ganti Password
                                    </DropdownItem>
                                ) : (
                                    <DropdownItem key="settings" href="/admin/settings">
                                        Pengaturan
                                    </DropdownItem>
                                )}
                                <DropdownItem key="logout" className="text-danger" color="danger">
                                    Logout
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </>
                ) : (
                    <>
                        <NavbarItem className="hidden sm:flex">
                            <Link href={loginHref} className="px-3 text-sm font-semibold text-ink hover:text-brand">
                                Login
                            </Link>
                        </NavbarItem>
                        <NavbarItem>
                            <Button as={Link} href="/home" size="sm">
                                Jelajahi Event
                            </Button>
                        </NavbarItem>
                    </>
                )}
            </NavbarContent>

            <NavbarMenu className="bg-cream pt-6">
                {items.map((item) => (
                    <NavbarMenuItem key={item.href} isActive={isActive(router.pathname, item.href)}>
                        <Link
                            href={item.href}
                            onClick={() => setIsMenuOpen(false)}
                            className="block py-2 font-display text-2xl font-bold text-ink"
                        >
                            {item.label}
                        </Link>
                    </NavbarMenuItem>
                ))}
                {!user && status !== "loading" && (
                    <NavbarMenuItem>
                        <Link href={loginHref} className="block py-2 font-display text-2xl font-bold text-brand">
                            Login
                        </Link>
                    </NavbarMenuItem>
                )}
            </NavbarMenu>
        </Navbar>
    );
};

export default PublicNavbar;
