import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";

const wishlistServices = {
    add: (eventId: string) => instance.post(`${endpoint.WISHLIST}/${eventId}`),
    remove: (eventId: string) => instance.delete(`${endpoint.WISHLIST}/${eventId}`),
}

export default wishlistServices
