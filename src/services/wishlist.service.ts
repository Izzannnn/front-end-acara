import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { IEventCard, IPagination } from "@/types/Event";

const wishlistServices = {
    list: (page: number, limit: number) =>
        instance.get<{ data: IEventCard[]; pagination: IPagination }>(endpoint.WISHLIST, { params: { page, limit } }),
    add: (eventId: string) => instance.post(`${endpoint.WISHLIST}/${eventId}`),
    remove: (eventId: string) => instance.delete(`${endpoint.WISHLIST}/${eventId}`),
}

export default wishlistServices
