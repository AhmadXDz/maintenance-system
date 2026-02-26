import api from './api';

export interface AnalyticsData {
    totalRequests: number;
    completedRequests: number;
    pendingRequests: number;
    inProgressRequests: number;
    totalUsers: number;
    activeUsers: number;
    totalTechnicians: number;
    activeTechnicians: number;
    avgCompletionTime: number;
    requestsByCategory: Record<string, number>;
    requestsByPriority: Record<string, number>;
    completionRate: number;
}

/**
 * Analytics Service
 * خدمة جلب التحليلات والإحصائيات
 */
class AnalyticsService {
    async getAnalytics(): Promise<AnalyticsData> {
        const response = await api.get('/analytics');
        return response.data.data;
    }
}

export const analyticsService = new AnalyticsService();
