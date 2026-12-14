import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { ICreateOrder, IOrder, IOrderStatus, IPointsSummary } from "@/types/Order";

const orderServices = {
    create: (payload: ICreateOrder) => instance.post<{ data: IOrder }>(endpoint.ORDERS, payload),
    detail: (orderCode: string) => instance.get<{ data: IOrder }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}`),
    status: (orderCode: string) => instance.get<{ data: IOrderStatus }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}/status`),
    pay: (orderCode: string) => instance.post<{ data: IOrder }>(`${endpoint.ORDERS}/${encodeURIComponent(orderCode)}/pay`),
    points: () => instance.get<{ data: IPointsSummary }>(endpoint.POINTS, { params: { limit: 1 } }),
}

export default orderServices
