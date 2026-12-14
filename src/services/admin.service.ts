import instance from "@/libs/axios/instance";
import {
    AnnouncementTarget, IAdminEventCard, IAdminEventDetail, IAdminMaster, IAdminOrder, IAdminOrderDetail, IAdminTicketType, IAdminUser, IAdminUserOrder,
    IAnnouncement, IDashboard, IEventPayload, IFinanceEventDetail, IFinanceEventRow, IFinanceSummary, IScanResult, IScanSummary, ISettings,
    ITicketTypePayload, MasterKind,
} from "@/types/Admin";
import { IListResponse, IPagination } from "@/types/Event";

const ADMIN = "/admin";

const adminServices = {
    dashboard: (period: string) => instance.get<{ data: IDashboard }>(`${ADMIN}/dashboard`, { params: { period } }),

    upload: (file: File) => {
        const form = new FormData();
        form.append("file", file);
        return instance.post<{ data: { url: string; publicId: string } }>(`${ADMIN}/upload`, form, {
            headers: { "Content-Type": "multipart/form-data" },
            timeout: 60000,
        });
    },

    events: (params: { search?: string; status?: string; page: number; limit: number }) =>
        instance.get<IListResponse<IAdminEventCard>>(`${ADMIN}/events`, { params }),
    event: (id: string) => instance.get<{ data: IAdminEventDetail }>(`${ADMIN}/events/${id}`),
    createEvent: (payload: IEventPayload) => instance.post<{ data: { _id: string } }>(`${ADMIN}/events`, payload),
    updateEvent: (id: string, payload: IEventPayload) => instance.put(`${ADMIN}/events/${id}`, payload),
    removeEvent: (id: string) => instance.delete(`${ADMIN}/events/${id}`),
    setEventStatus: (id: string, status: "draft" | "published") => instance.patch(`${ADMIN}/events/${id}/status`, { status }),
    setSalesClosed: (id: string, salesClosed: boolean) => instance.patch(`${ADMIN}/events/${id}/close-sales`, { salesClosed }),
    cancelEvent: (id: string) => instance.patch(`${ADMIN}/events/${id}/cancel`),

    createTicketType: (eventId: string, payload: ITicketTypePayload) =>
        instance.post<{ data: IAdminTicketType }>(`${ADMIN}/events/${eventId}/ticket-types`, payload),
    updateTicketType: (id: string, payload: ITicketTypePayload) => instance.put<{ data: IAdminTicketType }>(`${ADMIN}/ticket-types/${id}`, payload),
    removeTicketType: (id: string) => instance.delete(`${ADMIN}/ticket-types/${id}`),

    masters: (kind: MasterKind, params: { search?: string; isActive?: string; page: number; limit: number }) =>
        instance.get<IListResponse<IAdminMaster>>(`${ADMIN}/${kind}`, { params }),
    // Pilihan di form acara: hanya yang aktif (endpoint publik, tanpa pagination).
    activeMasters: (kind: MasterKind) => instance.get<{ data: IAdminMaster[] }>(`/${kind}`),
    createMaster: (kind: MasterKind, payload: Partial<IAdminMaster>) => instance.post(`${ADMIN}/${kind}`, payload),
    updateMaster: (kind: MasterKind, id: string, payload: Partial<IAdminMaster>) => instance.put(`${ADMIN}/${kind}/${id}`, payload),
    setMasterActive: (kind: MasterKind, id: string, isActive: boolean) => instance.patch(`${ADMIN}/${kind}/${id}/status`, { isActive }),
    removeMaster: (kind: MasterKind, id: string) => instance.delete(`${ADMIN}/${kind}/${id}`),

    orders: (params: Record<string, string | number>) => instance.get<IListResponse<IAdminOrder>>(`${ADMIN}/orders`, { params }),
    order: (id: string) => instance.get<{ data: IAdminOrderDetail }>(`${ADMIN}/orders/${id}`),

    financeSummary: (params: Record<string, string>) => instance.get<{ data: IFinanceSummary }>(`${ADMIN}/finance/summary`, { params }),
    financeEvents: (params: Record<string, string | number>) => instance.get<IListResponse<IFinanceEventRow>>(`${ADMIN}/finance/events`, { params }),
    financeEvent: (id: string, params: Record<string, string>) => instance.get<{ data: IFinanceEventDetail }>(`${ADMIN}/finance/events/${id}`, { params }),
    // Blob karena butuh token (tidak bisa lewat <a href>). Nama file dari Content-Disposition.
    financeExport: (params: Record<string, string>) =>
        instance.get<Blob>(`${ADMIN}/finance/export`, { params, responseType: "blob", timeout: 60000 }),

    scan: (eventId: string, code: string) => instance.post<{ data: IScanResult }>(`${ADMIN}/scan/validate`, { eventId, code }),
    scanSummary: (eventId: string) => instance.get<{ data: IScanSummary }>(`${ADMIN}/scan/summary/${eventId}`),

    users: (params: Record<string, string | number>) => instance.get<IListResponse<IAdminUser>>(`${ADMIN}/users`, { params }),
    user: (id: string, page: number) =>
        instance.get<{ data: { user: IAdminUser; orders: IAdminUserOrder[] }; pagination: IPagination }>(`${ADMIN}/users/${id}`, { params: { page, limit: 5 } }),
    setUserDisabled: (id: string, isDisabled: boolean) => instance.patch<{ data: IAdminUser }>(`${ADMIN}/users/${id}/status`, { isDisabled }),

    announcements: (page: number) => instance.get<IListResponse<IAnnouncement>>(`${ADMIN}/announcements`, { params: { page, limit: 10 } }),
    createAnnouncement: (payload: { title: string; message: string; target: AnnouncementTarget; eventId: string | null }) =>
        instance.post<{ data: IAnnouncement }>(`${ADMIN}/announcements`, payload),
    removeAnnouncement: (id: string) => instance.delete(`${ADMIN}/announcements/${id}`),

    settings: () => instance.get<{ data: { settings: ISettings; updatedAt: string | null; updatedBy: { fullname: string } | null } }>(`${ADMIN}/settings`),
    updateSettings: (payload: Partial<ISettings>) => instance.put(`${ADMIN}/settings`, payload),
}

export default adminServices
