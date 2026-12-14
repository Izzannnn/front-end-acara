import PageHead from "@/components/commons/PageHead";
import DashboardLayoutSidebar from "./DashboardLayoutSidebar";
import { ReactNode, useState } from "react";
import { SIDEBAR_ADMIN } from "./DashboardLayout.constans";
import { NavbarMenuToggle, Navbar } from "@nextui-org/react";

interface PropTypes{
    children: ReactNode;
    title?: string;
    description?:string
}

// Layout panel admin: palet sama, tampilan lebih tenang (tanpa bayangan keras).
const DashboardLayout = (props: PropTypes) => {
    const {children, description, title} = props
    const [open, setOpen] = useState(false)
    return (
        <>
    <PageHead title={title ? `${title} | Admin TixLy` : "Admin TixLy"} />

    <div className="flex w-full bg-cream text-ink">
      <DashboardLayoutSidebar
        sidebarItems={SIDEBAR_ADMIN}
        isOpen={open}
        onNavigate={() => setOpen(false)}
      />
      {open && (
        <button
          type="button"
          aria-label="Tutup menu"
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <Navbar
          className="flex justify-between bg-transparent px-4"
          isBlurred={false}
          classNames={{ wrapper: "p-0 max-w-none" }}
          position="static"
        >
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>

          <NavbarMenuToggle
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen(!open)}
            className="lg:hidden"
          />
        </Navbar>

        <div className="px-4 pb-10">
          {description && <p className="mb-4 text-small text-[#6F6256]">{description}</p>}
          {children}
        </div>
      </main>
    </div>
  </>
    )
}

export default DashboardLayout ;
