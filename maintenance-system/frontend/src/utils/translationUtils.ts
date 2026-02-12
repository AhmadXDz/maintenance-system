/**
 * Translation utilities for the maintenance system
 * مساعدات الترجمة لنظام الصيانة
 */

// Request Status translations
export const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
        'NEW': 'جديد',
        'UNDER_REVIEW': 'قيد المراجعة',
        'APPROVED': 'معتمد',
        'IN_PROGRESS': 'قيد التنفيذ',
        'ON_HOLD': 'معلق',
        'COMPLETED': 'مكتمل',
        'CANCELLED': 'ملغي',
    };
    return labels[status] || status;
};

// Request Category translations
export const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
        'ELECTRICAL': 'كهرباء',
        'PLUMBING': 'سباكة',
        'HVAC': 'تكييف وتهوية',
        'FURNITURE': 'أثاث',
        'EQUIPMENT': 'معدات طبية',
        'OTHER': 'أخرى',
    };
    return labels[category] || category;
};

// Request Priority translations
export const getPriorityLabel = (priority: string): string => {
    const labels: Record<string, string> = {
        'LOW': 'منخفض',
        'MEDIUM': 'متوسط',
        'HIGH': 'عالي',
        'URGENT': 'طارئ',
    };
    return labels[priority] || priority;
};

// User Role translations
export const getRoleLabel = (role: string): string => {
    const labels: Record<string, string> = {
        'ADMIN': 'مسؤول',
        'TECHNICIAN': 'فني',
        'EMPLOYEE': 'موظف',
    };
    return labels[role] || role;
};

// Request Impact translations
export const getImpactLabel = (impact: string): string => {
    const labels: Record<string, string> = {
        'CRITICAL': 'حرج',
        'MAJOR': 'كبير',
        'MINOR': 'بسيط',
        'NONE': 'لايوجد',
    };
    return labels[impact] || impact;
};

// Color mapping for statuses (Material-UI colors)
export const getStatusColor = (status: string): "info" | "primary" | "warning" | "success" | "default" | "error" => {
    switch (status) {
        case 'NEW': return 'info';
        case 'UNDER_REVIEW': return 'primary';
        case 'APPROVED': return 'primary';
        case 'IN_PROGRESS': return 'warning';
        case 'COMPLETED': return 'success';
        case 'ON_HOLD': return 'default';
        case 'CANCELLED': return 'error';
        default: return 'default';
    }
};

// Color mapping for priorities
export const getPriorityColor = (priority: string): string => {
    switch (priority) {
        case 'LOW': return '#10B981'; // green
        case 'MEDIUM': return '#F59E0B'; // amber
        case 'HIGH': return '#EF4444'; // red
        case 'URGENT': return '#DC2626'; // dark red
        default: return '#6B7280'; // gray
    }
};
