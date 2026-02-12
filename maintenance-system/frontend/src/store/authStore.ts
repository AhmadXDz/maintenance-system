import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    id: string; // The primary ID from backend
    username: string;
    email: string;
    fullName: string;
    role: 'ADMIN' | 'TECHNICIAN' | 'EMPLOYEE';
    department?: string;
    phone?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    login: (user: User, token: string, refreshToken: string) => void;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
    setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,

            login: (user, token, refreshToken) => {
                localStorage.setItem('token', token);
                localStorage.setItem('refreshToken', refreshToken);
                localStorage.setItem('user', JSON.stringify(user));
                set({ user, token, refreshToken, isAuthenticated: true });
            },

            logout: () => {
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
            },
            
            setToken: (token: string) => {
                localStorage.setItem('token', token);
                set({ token });
            },

            updateUser: (userData) => {
                set((state) => {
                    if (!state.user) return state;
                    const updatedUser = { ...state.user, ...userData };
                    localStorage.setItem('user', JSON.stringify(updatedUser));
                    return { user: updatedUser };
                });
            },
        }),
        {
            name: 'auth-storage',
            onRehydrateStorage: () => (state) => {
                // تحديث isAuthenticated بناءً على وجود token و user
                if (state && state.token && state.user) {
                    state.isAuthenticated = true;
                }
            },
        }
    )
);
