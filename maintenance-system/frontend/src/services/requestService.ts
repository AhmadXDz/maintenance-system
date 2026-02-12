import api from './api';

export interface Request {
    id: string;
    requestNumber: string;
    title: string;
    description: string;
    category: string;
    priority: string;
    status: string;
    location: string;
    floor?: string;
    roomNumber?: string;
    department?: string;
    impact?: string;
    contactPhone?: string;
    requesterName?: string;
    images?: string[];
    requesterId: string;
    assignedTechnicianId?: string;
    createdAt: string;
    updatedAt: string;
    startedAt?: string;
    completedAt?: string;
    requester?: {
        id: string;
        fullName: string;
        department?: string;
        phone?: string;
    };
    assignedTechnician?: {
        id: string;
        fullName: string;
        phone?: string;
    };
    comments?: Array<{
        id: string;
        comment: string;
        createdAt: string;
        user: {
            fullName: string;
            role: string;
        };
    }>;
    spareParts?: Array<{
        id: string;
        sparePartId: string;
        quantity: number;
        createdAt: string;
        part: {
            name: string;
            unit: string;
            cost: number;
        };
    }>;
}

export interface CreateRequestData {
    title: string;
    description: string;
    category: string;
    priority: string;
    location: string;
    floor?: string;
    roomNumber?: string;
    department?: string; // Optional if not inferred
    impact?: string;
    contactPhone?: string;
    requesterName?: string;
    images?: string[];
}

export const requestService = {
    // إنشاء طلب جديد
    createRequest: async (data: CreateRequestData) => {
        const response = await api.post('/requests', data);
        return response.data;
    },

    // الحصول على جميع الطلبات
    getAllRequests: async (params?: Record<string, string | number | boolean>) => {
        const response = await api.get('/requests', { params });
        return response.data;
    },

    // الحصول على تفاصيل طلب
    getRequestById: async (id: string) => {
        const response = await api.get(`/requests/${id}`);
        return response.data;
    },

    // تحديث حالة الطلب
    updateRequestStatus: async (id: string, status: string, notes?: string) => {
        const response = await api.patch(`/requests/${id}/status`, { status, notes });
        return response.data;
    },

    // تعيين فني للطلب (للمسؤول)
    updateRequestAssignment: async (id: string, technicianId: string) => {
        const response = await api.patch(`/requests/${id}/assign`, { technicianId });
        return response.data;
    },

    // الحصول على التحليلات (للمسؤول)
    getAnalytics: async () => {
        const response = await api.get('/requests/analytics');
        return response.data;
    }
};

export interface AnalyticsData {
    byStatus: { status: string; value: number }[];
    monthlyTrends: { month: string; count: number }[];
    technicianPerformance: { name: string; completedTasks: number; averageRating: string }[];
    monthlyCosts: { month: string; cost: number }[];
}
