import { ReactNode } from "react";
import PageHead from "@/components/commons/PageHead";
import PublicFooter from "./PublicFooter";
import PublicNavbar from "./PublicNavbar";

interface PropTypes {
    title?: string;
    description?: string;
    children: ReactNode;
}

// Layout halaman publik dan member: navbar atas (tamu/member) + footer.
const PublicLayout = (props: PropTypes) => {
    const { title, description, children } = props;
    return (
        <div className="flex min-h-screen flex-col bg-cream text-ink">
            <PageHead title={title} description={description} />
            <PublicNavbar />
            <div className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">{children}</div>
            <PublicFooter />
        </div>
    );
};

export default PublicLayout;
