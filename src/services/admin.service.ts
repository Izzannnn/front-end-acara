import instance from "@/libs/axios/instance";
import { IAdminEventCard, IAdminEventDetail, IAdminMaster, IAdminTicketType, IDashboard, IEventPayload, ITicketTypePayload, MasterKind } from "@/types/Admin";
import { IListResponse } from "@/types/Event";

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
}

export default adminServices
