type OrderStatus = "pending" | "paid" | "expired" | "failed";

interface IOrderItem {
    ticketTypeId: string;
    name: string;
    price: number;
    qty: number;
}

interface IOrderEvent {
    _id: string;
    title: string;
    slug: string;
    poster?: string;
    startAt: string;
    timezone: string;
    status: string;
    cityId?: { _id: string; name: string } | null;
}

interface IOrderTicket {
    _id: string;
    code: string;
    ticketTypeId: string;
    status: "unused" | "used" | string;
    usedAt?: string | null;
}

interface IOrder {
    _id: string;
    orderCode: string;
    eventId: IOrderEvent;
    items: IOrderItem[];
    subtotal: number;
    pointsUsed: number;
    discount: number;
    total: number;
    pointsEarned: number;
    status: OrderStatus;
    expiredAt: string;
    paidAt?: string | null;
    failureReason?: string | null;
    midtrans?: { token?: string | null; redirectUrl?: string | null };
    tickets?: IOrderTicket[];
    createdAt?: string;
}

interface IOrderStatus {
    orderCode: string;
    status: OrderStatus;
    total: number;
    expiredAt: string;
    paidAt?: string | null;
}

interface ICreateOrder {
    eventId: string;
    items: { ticketTypeId: string; qty: number }[];
    pointsUsed?: number;
}

interface IPointRules {
    rupiahPerPointEarned: number;
    pointValueRupiah: number;
    maxPointsRedeemPercent: number;
}

interface IPointsSummary {
    balance: number;
    valueRupiah: number;
    rules: IPointRules;
}

export type { OrderStatus, IOrderItem, IOrderEvent, IOrderTicket, IOrder, IOrderStatus, ICreateOrder, IPointRules, IPointsSummary };
