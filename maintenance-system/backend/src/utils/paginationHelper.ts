/**
 * دالة مساعدة لحساب الـ pagination
 */
export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
}

export interface PaginationResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

/**
 * استخراج معاملات الـ pagination من الـ query
 */
export const getPaginationParams = (
    page?: string | number,
    limit?: string | number
): PaginationParams => {
    const pageNum = typeof page === 'string' ? parseInt(page) : (page || 1);
    const limitNum = typeof limit === 'string' ? parseInt(limit) : (limit || 10);

    // التحقق من أن القيم صحيحة
    const validPage = Math.max(1, Number.isNaN(pageNum) ? 1 : pageNum);
    const validLimit = Math.max(1, Math.min(100, Number.isNaN(limitNum) ? 10 : limitNum)); // max 100 items per page

    return {
        page: validPage,
        limit: validLimit,
        skip: (validPage - 1) * validLimit,
    };
};

/**
 * إنشاء الـ response المكتمل للـ pagination
 */
export const createPaginationResponse = <T>(
    data: T[],
    total: number,
    params: PaginationParams
): PaginationResult<T> => {
    const { page, limit } = params;
    const totalPages = Math.ceil(total / limit);

    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        },
    };
};
