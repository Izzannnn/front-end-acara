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

interface IAdminOrder {
    _id: string;
    orderCode: string;
    items: { ticketTypeId: string; name: string; price: number; qty: number }[];
    subtotal: number;
    pointsUsed: number;
    discount: number;
    total: number;
    pointsEarned: number;
    status: "pending" | "paid" | "expired" | "failed";
    expiredAt: string;
    paidAt: string | null;
    failureReason: string | null;
    pointsRefundedAt?: string | null;
    midtrans?: { transactionId?: string | null; paymentType?: string | null };
    lateSettlement: { at: string; transactionStatus: string; paymentType?: string | null; grossAmount: string } | null;
    createdAt: string;
    userId: { _id: string; fullname: string; username: string; email: string; phone?: string | null } | null;
    eventId: { _id: string; title: string; slug: string; startAt: string; endAt?: string | null; timezone: string; venueName?: string; status: string } | null;
}

interface IAdminOrderDetail extends IAdminOrder {
    tickets: { _id: string; code: string; ticketTypeId: string; status: "unused" | "used"; usedAt: string | null }[];
}

interface IFinanceTotals {
    orders: number;
    ticketsSold: number;
    gross: number;
    pointsDiscount: number;
    net: number;
    refundNeeded: { orders: number; net: number };
}

interface IFinanceSummary {
    range: { from: string; to: string } | null;
    totals: IFinanceTotals;
    chart: { unit: "day" | "month"; series: IDashboardSeriesRow[] };
}

interface IFinanceEventRow extends IFinanceTotals {
    eventId: string;
    title: string;
    slug: string;
    startAt: string;
    eventStatus: string;
}

interface IFinanceEventDetail {
    event: { _id: string; title: string; slug: string; startAt: string; eventStatus: string };
    totals: IFinanceTotals;
    ticketTypes: { ticketTypeId: string; name: string; ticketsSold: number; gross: number }[];
}

// POST /admin/scan/validate: selalu 200, hasil di result.
type IScanResult =
    | { result: "valid"; ticket: { holderName: string; ticketType: string; eventTitle: string }; usedAt: string }
    | { result: "used"; reason: "already_used"; message: string; usedAt: string }
    | { result: "invalid"; reason: "not_found" | "other_event" | "event_cancelled"; message: string };

interface IScanSummary {
    event: { _id: string; title: string; status: string };
    totalTickets: number;
    checkedIn: number;
    remaining: number;
    ticketTypes: { ticketTypeId: string; name: string; total: number; checkedIn: number }[];
}

interface IAdminUser {
    _id: string;
    fullname: string;
    username: string;
    email: string;
    phone?: string | null;
    profilePicture?: string;
    role: string;
    points: number;
    isActive: boolean;
    isDisabled?: boolean;
    createdAt: string;
}

interface IAdminUserOrder {
    _id: string;
    orderCode: string;
    total: number;
    pointsUsed: number;
    pointsEarned: number;
    status: string;
    createdAt: string;
    paidAt: string | null;
    eventId: { _id: string; title: string; slug: string; startAt: string; status: string } | null;
}

type AnnouncementTarget = "all" | "wishlist" | "buyers";

interface IAnnouncement {
    _id: string;
    title: string;
    message: string;
    target: AnnouncementTarget;
    recipientCount: number;
    createdAt: string;
    eventId: { _id: string; title: string; slug: string } | null;
    createdBy: { _id: string; fullname: string } | null;
}

interface ISettings {
    paymentTimeoutMinutes: number;
    maxTicketsPerOrder: number;
    rupiahPerPointEarned: number;
    pointValueRupiah: number;
    maxPointsRedeemPercent: number;
}

export type {
    IAdminOrder, IAdminOrderDetail, IFinanceTotals, IFinanceSummary, IFinanceEventRow, IFinanceEventDetail, IScanResult, IScanSummary,
    IAdminUser, IAdminUserOrder, AnnouncementTarget, IAnnouncement, ISettings,
};
export type { MasterKind, IAdminMaster, IDashboard, IDashboardSeriesRow, IAdminEventCard, IAdminTicketType, IAdminEventDetail, IEventPayload, ITicketTypePayload };
