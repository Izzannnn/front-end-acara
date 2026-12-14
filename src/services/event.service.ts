import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { IEventCard, IEventDetail, IEventQuery, IListResponse, IMaster } from "@/types/Event";

const eventServices = {
    list: (params: IEventQuery) =>
        instance.get<IListResponse<IEventCard>>(endpoint.EVENTS, { params }),
    featured: () =>
        instance.get<{ data: IEventCard[] }>(`${endpoint.EVENTS}/featured`),
    detail: (slug: string, token?: string) =>
        instance.get<{ data: IEventDetail }>(`${endpoint.EVENTS}/${encodeURIComponent(slug)}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }),
    genres: () => instance.get<{ data: IMaster[] }>(endpoint.GENRES),
    cities: () => instance.get<{ data: IMaster[] }>(endpoint.CITIES),
}

export default eventServices
