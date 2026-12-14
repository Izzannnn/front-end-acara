import { IArtist, IEventCard, IMaster, ITicketType } from "./Event";

type MasterKind = "genres" | "cities" | "artists";

interface IAdminMaster extends IMaster {
    isActive: boolean;
    type?: "solo" | "band" | "grup";
    photo?: string | null;
}

interface IDashboardSeriesRow {
    key: string;
    orders: number;
    gross: number;
    net: number;
}

interface IDashboard {
    cards: {
        totalEvents: number;
        activeEvents: number;
        ticketsSold: number;
        revenue: number;
        totalMembers: number;
        pendingOrders: number;
        lateSettlements: number;
        refundNeeded: number;
    };
    chart: { period: "7d" | "30d" | "monthly"; unit: "day" | "month"; series: IDashboardSeriesRow[] };
    topEvents: { _id: string; title: string; slug: string; poster?: string; startAt: string; status: string; totalSold: number }[];
    recentOrders: {
        _id: string;
        orderCode: string;
        total: number;
        status: string;
        createdAt: string;
        userId: { fullname: string; email: string } | null;
        eventId: { title: string; slug: string } | null;
    }[];
    lowQuota: {
        ticketTypeId: string;
        name: string;
        quota: number;
        sold: number;
        reserved: number;
        available: number;
        event: { _id: string; title: string; slug: string; startAt: string };
    }[];
}

interface IAdminEventCard extends IEventCard {
    likeCount: number;
    totalSold?: number;
}

interface IAdminTicketType extends ITicketType {
    eventId: string;
    sold: number;
    reserved: number;
}

interface IAdminEventDetail extends IAdminEventCard {
    description: string;
    gallery: string[];
    terms: string;
    artists: IArtist[];
    ticketTypes: IAdminTicketType[];
}

interface IEventPayload {
    title: string;
    description: string;
    poster: string;
    gallery: string[];
    genres: string[];
    cityId: string;
    venueName: string;
    address: string;
    startAt: string;
    endAt: string | null;
    timezone: string;
    artists: string[];
    organizerName: string;
    organizerLogo: string | null;
    terms: string;
    isFeatured: boolean;
}

interface ITicketTypePayload {
    name: string;
    price: number;
    quota: number;
    description: string;
    saleStartAt: string | null;
    saleEndAt: string | null;
    maxPerOrder: number | null;
}

export type { MasterKind, IAdminMaster, IDashboard, IDashboardSeriesRow, IAdminEventCard, IAdminTicketType, IAdminEventDetail, IEventPayload, ITicketTypePayload };
