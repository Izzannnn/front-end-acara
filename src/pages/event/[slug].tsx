import type { GetServerSideProps } from "next";
import Head from "next/head";
import PublicLayout from "@/components/layouts/PublicLayout";
import EventDetail from "@/components/views/EventDetail";
import eventServices from "@/services/event.service";
import { IEventDetail } from "@/types/Event";
import { getErrorStatus } from "@/utils/error";
import { formatEventDateTime } from "@/utils/format";
import { isCloudinaryUrl } from "@/utils/image";

interface PropTypes {
    event: IEventDetail;
}

const EventDetailPage = (props: PropTypes) => {
    const { event } = props;
    const description = `${formatEventDateTime(event.startAt, event.timezone)} · ${event.venueName}${event.cityId ? `, ${event.cityId.name}` : ""}`;
    return (
        <PublicLayout title={`${event.title} | TixLy`} description={description}>
            <Head>
                <meta property="og:type" content="website" />
                <meta property="og:title" content={event.title} />
                <meta property="og:description" content={description} />
                {isCloudinaryUrl(event.poster) && <meta property="og:image" content={event.poster} />}
                <meta name="twitter:card" content="summary_large_image" />
            </Head>
            <EventDetail initialEvent={event} />
        </PublicLayout>
    )
}

// Data publik saja (tanpa token) untuk meta OG; isWishlisted diambil di browser per user.
export const getServerSideProps: GetServerSideProps<PropTypes> = async ({ params, res }) => {
    const slug = typeof params?.slug === "string" ? params.slug : "";
    try {
        const result = await eventServices.detail(slug);
        res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
        return { props: { event: result.data.data } };
    } catch (error) {
        if (getErrorStatus(error) === 404) return { notFound: true };
        throw error;
    }
}

export default EventDetailPage
