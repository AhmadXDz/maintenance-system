/**
 * Validation utilities for the maintenance system
 * مساعدات التحقق من البيانات لنظام الصيانة
 */

/**
 * Validates email format
 */
export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validates Saudi phone number format
 * Accepts: 05xxxxxxxx, 5xxxxxxxx, +9665xxxxxxxx, 9665xxxxxxxx
 */
export const validatePhone = (phone: string): boolean => {
    // Remove spaces and dashes
    const cleaned = phone.replace(/[\s-]/g, '');
    
    // Saudi phone patterns
    const patterns = [
        /^05\d{8}$/,           // 05xxxxxxxx
        /^5\d{8}$/,            // 5xxxxxxxx
        /^\+9665\d{8}$/,       // +9665xxxxxxxx
        /^9665\d{8}$/,         // 9665xxxxxxxx
    ];
    
    return patterns.some(pattern => pattern.test(cleaned));
};

/**
 * Validates password complexity
 * Requirements: 8+ chars, uppercase, lowercase, number, special char
 */
export const validatePassword = (password: string): { valid: boolean; message?: string } => {
    if (password.length < 8) {
        return { valid: false, message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' };
    }
    
    if (!/[a-z]/.test(password)) {
        return { valid: false, message: 'كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل' };
    }
    
    if (!/[A-Z]/.test(password)) {
        return { valid: false, message: 'كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل' };
    }
    
    if (!/[0-9]/.test(password)) {
        return { valid: false, message: 'كلمة المرور يجب أن تحتوي على رقم واحد على الأقل' };
    }
    
    if (!/[@$!%*?&]/.test(password)) {
        return { valid: false, message: 'كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل (@$!%*?&)' };
    }
    
    return { valid: true };
};

/**
 * Validates username format
 * Requirements: 3-20 chars, alphanumeric and underscore only
 */
export const validateUsername = (username: string): { valid: boolean; message?: string } => {
    if (username.length < 3) {
        return { valid: false, message: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' };
    }
    
    if (username.length > 20) {
        return { valid: false, message: 'اسم المستخدم يجب ألا يتجاوز 20 حرف' };
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return { valid: false, message: 'اسم المستخدم يجب أن يحتوي على أحرف وأرقام فقط' };
    }
    
    return { valid: true };
};

/**
 * Validates if a string is not empty and has minimum length
 */
export const validateRequired = (value: string, minLength: number = 1, fieldName: string = 'الحقل'): { valid: boolean; message?: string } => {
    if (!value || value.trim().length === 0) {
        return { valid: false, message: `${fieldName} مطلوب` };
    }
    
    if (value.trim().length < minLength) {
        return { valid: false, message: `${fieldName} يجب أن يكون ${minLength} أحرف على الأقل` };
    }
    
    return { valid: true };
};
