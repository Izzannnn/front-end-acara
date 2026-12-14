interface IMe {
    _id: string;
    fullname: string;
    username: string;
    email: string;
    role: string;
    phone?: string | null;
    profilePicture?: string;
    points: number;
}

interface IUpdateProfile {
    fullname?: string;
    phone?: string | null;
}

interface IChangePassword {
    oldPassword: string;
    password: string;
    confirmPassword: string;
}

interface IPointLog {
    _id: string;
    type: "earn" | "redeem" | "refund";
    amount: number;
    balanceAfter: number;
    note: string;
    orderCode: string | null;
    createdAt: string;
}

interface INotification {
    _id: string;
    type: string;
    title: string;
    message: string;
    link: string;
    refType: "order" | "event" | null;
    orderCode: string | null;
    eventSlug: string | null;
    isRead: boolean;
    createdAt: string;
}

export type { IMe, IUpdateProfile, IChangePassword, IPointLog, INotification };
