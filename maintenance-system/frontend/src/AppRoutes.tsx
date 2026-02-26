import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './store/authStore';
import { ProtectedRoute } from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateRequest from './pages/CreateRequest';
import RequestDetail from './pages/RequestDetail';
import RequestsList from './pages/RequestsList';
import Profile from './pages/Profile';
import UserManagement from './pages/admin/UserManagement';
import Analytics from './pages/admin/Analytics';
import InventoryManagement from './pages/admin/InventoryManagement';
import ScheduleManagement from './pages/admin/ScheduleManagement';


const AppRoutes = () => {
    const location = useLocation();
    const { isAuthenticated } = useAuthStore();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* تسجيل الدخول */}
                <Route
                    path="/login"
                    element={
                        isAuthenticated ? <Navigate to="/" replace /> : <Login />
                    }
                />

                {/* الصفحة الرئيسية */}
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/requests"
                    element={
                        <ProtectedRoute>
                            <RequestsList />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/create-request"
                    element={
                        <ProtectedRoute allowedRoles={['EMPLOYEE', 'ADMIN']}>
                            <CreateRequest />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/requests/:id"
                    element={
                        <ProtectedRoute>
                            <RequestDetail />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN', 'TECHNICIAN']}>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <UserManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/inventory"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN', 'TECHNICIAN']}>
                            <InventoryManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/analytics"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <Analytics />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/schedules"
                    element={
                        <ProtectedRoute allowedRoles={['ADMIN', 'TECHNICIAN']}>
                            <ScheduleManagement />
                        </ProtectedRoute>
                    }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    );
};

export default AppRoutes;
