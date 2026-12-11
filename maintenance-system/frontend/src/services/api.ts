import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const isLocalBrowser = ['localhost', '127.0.0.1'].includes(window.location.hostname);

let API_URL = configuredApiUrl
    || (isLocalBrowser ? 'http://localhost:3000' : window.location.origin);

// ضمان وجود /api في نهاية الرابط إذا لم يكن موجوداً
if (API_URL && !API_URL.endsWith('/api') && !API_URL.includes('/api/')) {
    API_URL = `${API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL}/api`;
}

const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
        'bypass-tunnel-reminder': 'true',
    },
});

// إضافة Token تلقائياً
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// معالجة الأخطاء وتجديد Token
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        // إذا كان الخطأ 401 ولم يتم تجربة التجديد بعد
        if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/login')) {
            originalRequest._retry = true;
            
            try {
                // محاولة الحصول على Refresh Token من LocalStorage مباشرة
                const refreshToken = localStorage.getItem('refreshToken');
                
                if (!refreshToken) {
                    throw new Error('No refresh token available');
                }

                // طلب تجديد Token
                const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
                const { token } = response.data;
                
                if (token) {
                    // تحديث Token في LocalStorage
                    localStorage.setItem('token', token);
                    
                    // تحديث الـ Header للطلب الأصلي
                    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                    originalRequest.headers['Authorization'] = `Bearer ${token}`;
                    
                    // تحديث Zustand Store (طريقة غير مباشرة عبر استيراد المتجر)
                    // نستخدم require لتجنب مشاكل التبعية الدائرية إذا أمكن، أو نعتمد على أن المتجر سيحدث نفسه عند إعادة التحميل
                    // لكن للأمان سنحاول تحديثه
                    try {
                        const { useAuthStore } = await import('../store/authStore');
                        useAuthStore.getState().setToken(token);
                    } catch (e) {
                        console.warn('Failed to update auth store directly', e);
                    }

                    return axiosInstance(originalRequest);
                }
            } catch (refreshError) {
                // فشل التجديد - تسجيل الخروج
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                localStorage.removeItem('auth-storage');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }
        
        return Promise.reject(error);
    }
);

export default axiosInstance;
