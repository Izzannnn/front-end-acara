import Link from "next/link";
import { useEffect, useState } from "react";
import { FiArrowUpRight, FiMenu, FiX } from "react-icons/fi";

import Logo from "@/components/commons/Logo";
import environment from "@/config/environment";
import { cn } from "@/utils/cn";

import { LANDING_NAV } from "./Landing.constants";
import { focusRing, primaryButton } from "./LandingUI";

const LandingNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleNavigate = () => setIsOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "relative transition-colors duration-300",
          isScrolled || isOpen
            ? "bg-cream/90 backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        {/* tepi bawah berperforasi seperti sobekan tiket */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 bottom-0 h-[2px] bg-[linear-gradient(90deg,#171310_50%,transparent_50%)] bg-[length:14px_2px] bg-repeat-x transition-opacity duration-300",
            isScrolled || isOpen ? "opacity-30" : "opacity-0",
          )}
        />
        <div className="mx-auto flex h-[76px] w-full items-center justify-between px-5 sm:px-8 lg:px-12 2xl:px-20">
          <Logo />

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 lg:flex"
          >
            {LANDING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 text-sm font-semibold text-[#6F6256] transition-colors hover:text-ink",
                  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100",
                  focusRing,
                  "rounded-sm",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-4 lg:flex xl:gap-5">
            <Link
              href="/auth/login"
              className={cn(
                "rounded-md px-2 py-2 text-sm font-semibold text-ink transition-colors hover:text-brand",
                focusRing,
              )}
            >
              Login
            </Link>
            <Link
              href="#event"
              className={cn(
                primaryButton,
                "group px-5 py-2.5 text-sm",
                focusRing,
                "focus-visible:ring-offset-cream",
              )}
            >
              Jelajahi Event
              <FiArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <button
            type="button"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
            aria-controls="menu-mobile"
            onClick={() => setIsOpen((value) => !value)}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-full border border-[#DCCDBD] bg-white/70 text-ink transition hover:border-ink lg:hidden",
              focusRing,
            )}
          >
            {isOpen ? (
              <FiX aria-hidden="true" className="h-5 w-5" />
            ) : (
              <FiMenu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id="menu-mobile"
          className="fixed inset-x-0 bottom-0 top-[76px] z-40 overflow-y-auto bg-cream px-5 pb-10 pt-6 lg:hidden"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col">
            {LANDING_NAV.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleNavigate}
                className={cn(
                  "flex items-center justify-between border-b border-[#E9DDCF] py-5 font-display text-3xl font-bold tracking-[-0.03em] text-ink transition-colors hover:text-brand",
                  focusRing,
                  index === 0 && "border-t",
                )}
              >
                {item.label}
                <FiArrowUpRight
                  aria-hidden="true"
                  className="h-5 w-5 text-[#A39484]"
                />
              </Link>
            ))}
          </nav>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="#event"
              onClick={handleNavigate}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-sm font-semibold text-white",
                focusRing,
              )}
            >
              Jelajahi Event
              <FiArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/auth/login"
              onClick={handleNavigate}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-full border border-[#DCCDBD] bg-white/70 px-6 py-4 text-sm font-semibold text-ink",
                focusRing,
              )}
            >
              Login
            </Link>
            {environment.CONTACT_EMAIL && (
            <Link
              href={`mailto:${environment.CONTACT_EMAIL}?subject=Bantuan%20TixLy`}
              onClick={handleNavigate}
              className={cn(
                "mt-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#7E6F60]",
                focusRing,
              )}
            >
              Hubungi Kami
            </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default LandingNavbar;
