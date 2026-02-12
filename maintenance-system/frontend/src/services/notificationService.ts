import api from './api';

export interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    isRead: boolean;
    relatedRequestId?: string;
    createdAt: string;
    relatedRequest?: {
        id: string;
        requestNumber: string;
        title: string;
        status: string;
    };
}

export const notificationService = {
    getNotifications: async (page = 1, limit = 10) => {
        const response = await api.get(`/notifications?page=${page}&limit=${limit}`);
        return response.data;
    },

    markAsRead: async (id: string) => {
        const response = await api.put(`/notifications/${id}/read`);
        return response.data;
    },

    markAllAsRead: async () => {
        const response = await api.put(`/notifications/read-all`);
        return response.data;
    },

    deleteNotification: async (id: string) => {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    },

    deleteAllNotifications: async () => {
        const response = await api.delete('/notifications');
        return response.data;
    }
};
