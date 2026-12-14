import { IEventLabels } from "@/utils/event";

interface IMaster {
    _id: string;
    name: string;
}

interface IArtist extends IMaster {
    type: "solo" | "band" | "group" | string;
    photo: string | null;
}

interface IPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

interface IListResponse<T> {
    message: string;
    data: T[];
    pagination: IPagination;
}

// Kartu acara: GET /events, /events/featured, /wishlist.
interface IEventCard {
    _id: string;
    title: string;
    slug: string;
    poster: string;
    genres: IMaster[];
    cityId: IMaster | null;
    venueName: string;
    address: string;
    startAt: string;
    endAt: string | null;
    timezone: string;
    artists: IArtist[];
    organizerName: string;
    organizerLogo: string | null;
    status: "published" | "cancelled" | string;
    salesClosed: boolean;
    isFeatured: boolean;
    minPrice: number | null;
    labels: IEventLabels;
    canBuy: boolean;
    // Hanya ada bila request membawa token valid.
    isWishlisted?: boolean;
}

interface ITicketType {
    _id: string;
    name: string;
    price: number;
    quota: number;
    description: string;
    saleStartAt: string | null;
    saleEndAt: string | null;
    maxPerOrder: number | null;
    available: number;
    soldOut: boolean;
    almostSold: boolean;
    saleNotStarted: boolean;
    saleEnded: boolean;
    onSale: boolean;
}

interface IEventDetail extends IEventCard {
    description: string;
    gallery: string[];
    terms: string;
    ticketTypes: ITicketType[];
}

interface IEventQuery {
    search?: string;
    cityId?: string;
    genreId?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: string;
    page?: number;
    limit?: number;
}

export type { IMaster, IArtist, IPagination, IListResponse, IEventCard, ITicketType, IEventDetail, IEventQuery };
