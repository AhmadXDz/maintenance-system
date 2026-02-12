import api from './api';

export interface SparePart {
    id: string;
    name: string;
    description?: string;
    unit: string;
    stock: number;
    minStock: number;
    cost?: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface AddPartUsageData {
    requestId: string;
    partId: string;
    quantity: number;
}

export const sparePartService = {
    // Get all spare parts
    getAllSpareParts: async () => {
        const response = await api.get('/spare-parts');
        return response.data;
    },

    // Add usage of a spare part to a request
    addPartUsage: async (data: AddPartUsageData) => {
        const response = await api.post('/spare-parts/usage', data);
        return response.data;
    },

    // Create a new spare part (Admin only)
    createSparePart: async (data: Partial<SparePart>) => {
        const response = await api.post('/spare-parts', data);
        return response.data;
    },

    // Update an existing spare part (Admin only)
    updateSparePart: async (id: string, data: Partial<SparePart>) => {
        const response = await api.put(`/spare-parts/${id}`, data);
        return response.data;
    },

    // Delete a spare part (Admin only)
    deleteSparePart: async (id: string) => {
        const response = await api.delete(`/spare-parts/${id}`);
        return response.data;
    }
};
