/**
 * Format Utilities
 * أدوات التنسيق
 */

// تنسيق التاريخ: العربية (مصر) مع دعم اختيار نظام الأرقام
export const formatDate = (date: string | Date, useArabNumerals = false): string => {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        numberingSystem: useArabNumerals ? 'arab' : 'latn'
    }).format(d);
};

// تنسيق الوقت: العربية (مصر) مع دعم اختيار نظام الأرقام
export const formatTime = (date: string | Date, useArabNumerals = false): string => {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        numberingSystem: useArabNumerals ? 'arab' : 'latn'
    }).format(d);
};

// تنسيق التاريخ والوقت معاً
export const formatDateTime = (date: string | Date, useArabNumerals = false): string => {
    if (!date) return '';
    return `${formatDate(date, useArabNumerals)} ${formatTime(date, useArabNumerals)}`;
};

// تنسيق الأرقام: العربية (مصر) مع دعم اختيار نظام الأرقام
export const formatNumber = (num: number, useArabNumerals = false): string => {
    if (num === undefined || num === null) return '';
    return new Intl.NumberFormat('ar-EG', {
        numberingSystem: useArabNumerals ? 'arab' : 'latn'
    }).format(num);
};

// تنسيق العملة (إن لزم الأمر)
export const formatCurrency = (amount: number): string => {
    if (amount === undefined || amount === null) return '';
    return new Intl.NumberFormat('ar-EG', {
        style: 'currency',
        currency: 'ILS',
        numberingSystem: 'latn'
    }).format(amount);
};
