import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { ICreateOrder, IOrder, IOrderStatus, IPointsSummary } from "@/types/Order";
import { IPagination } from "@/types/Event";
import { IPointLog } from "@/types/Member";

const orderServices = {
    create: (payload: ICreateOrder) => instance.post<{ data: IOrder }>(endpoint.ORDERS, payload),
    detail: (orderCode: string) => instance.get<{ data: IOrder }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}`),
    status: (orderCode: string) => instance.get<{ data: IOrderStatus }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}/status`),
    pay: (orderCode: string) => instance.post<{ data: IOrder }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}/pay`),
    list: (params: { tab: "active" | "past"; page: number; limit: number }) =>
        instance.get<{ data: IOrder[]; pagination: IPagination }>(endpoint.ORDERS, { params }),
    points: () => instance.get<{ data: IPointsSummary }>(endpoint.POINTS, { params: { limit: 1 } }),
    pointsHistory: (page: number, limit: number) =>
        instance.get<{ data: IPointsSummary & { history: IPointLog[] }; pagination: IPagination }>(endpoint.POINTS, { params: { page, limit } }),
}

export default orderServices
