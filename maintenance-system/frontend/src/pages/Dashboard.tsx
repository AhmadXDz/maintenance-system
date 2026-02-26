import { useEffect, useState } from 'react';

const DASH_PULSE = `
@keyframes dash-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(239,68,68,0.60); }
  70%  { box-shadow: 0 0 0 7px rgba(239,68,68,0); }
  100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
}
`;

import {
    Box,
    Typography,
    Button,
    Stack,

    Divider,
    Avatar,
    Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, type User } from '../store/authStore';
import {
    Add,
    History,
    Inventory,
    Assessment,
    CalendarMonth,
    People,
    PostAdd,
    ArrowBack,
    FiberManualRecord,
} from '@mui/icons-material';
import { requestService, type Request } from '../services/requestService';
import TechnicianDashboard from './TechnicianDashboard';
import { socketService } from '../services/socketService';
import { formatDate } from '../utils/formatUtils';

import PageContainer from '../components/layout/PageContainer';

import api from '../services/api';
import { getStatusLabel } from '../utils/translationUtils';
import EmptyState from '../components/common/EmptyState';
import PageTransition from '../components/common/PageTransition';

import { colors } from '../theme';

// ── Helpers ────────────────────────────────────────────
const getStatusChipStyle = (status: string) => {
    const map: Record<string, { bg: string; color: string; border: string; dot: string }> = {
        NEW:         { bg: '#DBEAFE', color: '#1D4ED8', border: '#93C5FD', dot: '#2563EB' },
        IN_PROGRESS: { bg: '#FEF3C7', color: '#B45309', border: '#FCD34D', dot: '#D97706' },
        COMPLETED:   { bg: '#DCFCE7', color: '#15803D', border: '#86EFAC', dot: '#16A34A' },
        CANCELLED:   { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1', dot: '#94A3B8' },
    };
    return map[status] ?? map['NEW'];
};

const getPriorityInfo = (priority?: string) => {
    const map: Record<string, { label: string; color: string; bg: string; dot: string }> = {
        LOW:      { label: 'منخفض', color: '#15803D', bg: '#DCFCE7', dot: '#16A34A' },
        MEDIUM:   { label: 'متوسط', color: '#92400E', bg: '#FEF3C7', dot: '#D97706' },
        HIGH:     { label: 'عالٍ',  color: '#C2410C', bg: '#FFEDD5', dot: '#EA580C' },
        URGENT:   { label: 'عاجل', color: '#9F1239', bg: '#FFF1F2', dot: '#E11D48' },
    };
    return map[priority ?? ''] ?? null;
};

const getInitials = (name: string = '') => {
    const p = name.trim().split(' ');
    return p.length >= 2 ? p[0][0] + p[1][0] : (p[0][0] ?? '؟');
};

// ── Quick Navigation Strip ─────────────────────────────
interface NavItem {
    title: string;
    icon: React.ReactNode;
    path: string;
    badge?: number;
    accentColor?: string;
}

// ── Component ──────────────────────────────────────────
const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [requests, setRequests] = useState<Request[]>([]);
    const [pendingTechCount, setPendingTechCount] = useState(0);


    useEffect(() => {
        if (user) {
            socketService.connect(user.id);
            socketService.onNewRequest((newReq) => {
                setRequests(prev => {
                    const exists = prev.some(r => r.id === newReq.id);
                    if (exists) return prev.map(r => r.id === newReq.id ? newReq : r);
                    return [newReq, ...prev];
                });
            });
            socketService.onRequestStatusUpdated((updatedReq) => {
                setRequests(prev => prev.map(r => r.id === updatedReq.id ? updatedReq : r));
            });
        }

        const init = async () => {
            try {
                const data = await requestService.getAllRequests({ limit: 5 });
                setRequests(data.requests || []);
            } catch (err) { console.error(err); }

            // Removed stats calculation for Dashboard as it's now handled in Analytics or not needed for Employee view


            if (user?.role === 'ADMIN') {
                try {
                    const res = await api.get('/auth/users');
                    const allUsers = res.data.users || [];
                    const pending = allUsers.filter((u: User & { isActive: boolean }) =>
                        u.role === 'TECHNICIAN' && !u.isActive
                    ).length;
                    setPendingTechCount(pending);
                } catch (err) { console.error(err); }
            }
        };

        init();

        return () => {
            socketService.off('new_request');
            socketService.off('request_status_updated');
        };
    }, [user]);

    // ── Technician Route ──
    if (user?.role === 'TECHNICIAN') {
        return <TechnicianDashboard />;
    }

    // ── Admin / Employee Quick Nav ──
    const adminNavItems: NavItem[] = [
        { title: 'طلب صيانة جديد', icon: <PostAdd />,       path: '/create-request', accentColor: '#0F6FBF' },
        { title: 'إدارة المستخدمين', icon: <People />,      path: '/admin/users',    accentColor: '#7C3AED', badge: pendingTechCount },
        { title: 'إدارة المخزون',   icon: <Inventory />,    path: '/admin/inventory', accentColor: '#059669' },
        { title: 'التحليلات',        icon: <Assessment />,   path: '/admin/analytics', accentColor: '#DC2626' },
        { title: 'الصيانة الوقائية', icon: <CalendarMonth />, path: '/admin/schedules', accentColor: '#D97706' },
    ];

    // ── Render ──
    return (
        <PageContainer maxWidth="xl">
            <style>{DASH_PULSE}</style>
            <PageTransition>

                {/* ── Page Header ── */}
                <Box mb={4} sx={{
                    background: 'linear-gradient(135deg, #042b50 0%, #0A5491 50%, #1a80d4 100%)',
                    borderRadius: '20px',
                    p: { xs: 3, sm: 4 },
                    boxShadow: '0 10px 36px rgba(15,111,191,0.28)',
                    position: 'relative', overflow: 'hidden',
                }}>
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '50px 50px' }} />
                    <Box display="flex" alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
                        <Box display="flex" alignItems="center" gap={2.5}>
                            <Box sx={{ width: 52, height: 52, borderRadius: '14px', flexShrink: 0, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.15)', '& svg': { color: 'white', fontSize: 28 } }}>
                                <Assessment />
                            </Box>
                            <Box>
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: { xs: '1.35rem', sm: '1.7rem' }, color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                                    {user?.role === 'ADMIN' ? 'لوحة تحكم المسؤول' : 'نظرة عامة'}
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                    نظام إدارة الصيانة — المستشفى الأهلي الخليل
                                </Typography>
                            </Box>
                        </Box>
                        {user?.role === 'EMPLOYEE' && (
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={() => navigate('/create-request')}
                                sx={{ bgcolor: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', fontFamily: "'Cairo',sans-serif", fontWeight: 700, borderRadius: '12px', px: 3, py: 1.2, whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' }, boxShadow: 'none' }}
                            >
                                طلب صيانة جديد
                            </Button>
                        )}
                    </Box>
                </Box>

                {/* ══════════════════════════════════════════════
                    STATS ROW (Employee only — Admin sees stats in Analytics page)
                ══════════════════════════════════════════════ */}
                {/* Stats Row removed for Employee role per request */}


                {/* ══════════════════════════════════════════════
                    QUICK NAVIGATION STRIP (Admin only)
                ══════════════════════════════════════════════ */}
                {user?.role === 'ADMIN' && (
                    <Box mb={4}>
                        <Typography
                            sx={{
                                fontFamily: "'Cairo', sans-serif",
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                color: '#94A3B8',
                                letterSpacing: '0.09em',
                                textTransform: 'uppercase',
                                mb: 2,
                            }}
                        >
                            الإجراءات السريعة
                        </Typography>

                        {/* Premium Grid of Action Cards */}
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: 'repeat(2, 1fr)',
                                    sm: 'repeat(3, 1fr)',
                                    md: 'repeat(5, 1fr)',
                                },
                                gap: 1.5,
                            }}
                        >
                            {adminNavItems.map((item, idx) => (
                                <Box
                                    key={idx}
                                    onClick={() => navigate(item.path)}
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: 1.25,
                                        p: 2,
                                        borderRadius: '14px',
                                        cursor: 'pointer',
                                        bgcolor: '#FFFFFF',
                                        border: '1px solid #E2E8F0',
                                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
                                        transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: `0 10px 24px ${item.accentColor}25, 0 4px 8px rgba(15, 23, 42, 0.08)`,
                                            borderColor: `${item.accentColor}55`,
                                        },
                                        // Top accent bar
                                        '&::before': {
                                            content: '""',
                                            position: 'absolute',
                                            top: 0, left: 0, right: 0,
                                            height: '3px',
                                            background: `linear-gradient(90deg, ${item.accentColor}, ${item.accentColor}99)`,
                                            borderRadius: '14px 14px 0 0',
                                        },
                                    }}
                                >
                                    {/* Icon Container */}
                                    <Box
                                        sx={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: '12px',
                                            background: `linear-gradient(135deg, ${item.accentColor}22, ${item.accentColor}11)`,
                                            border: `1.5px solid ${item.accentColor}22`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            position: 'relative',
                                            '& svg': { fontSize: 22, color: item.accentColor },
                                        }}
                                    >
                                        {item.icon}
                                        {/* Badge */}
                                        {item.badge !== undefined && item.badge > 0 && (
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    top: -5, left: -5,
                                                    bgcolor: '#DC2626',
                                                    color: 'white',
                                                    borderRadius: '999px',
                                                    fontSize: '0.6rem',
                                                    fontWeight: 700,
                                                    fontFamily: "'Cairo', sans-serif",
                                                    px: 0.65,
                                                    minWidth: 17,
                                                    height: 17,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 0 0 2px white',
                                                }}
                                            >
                                                {item.badge > 99 ? '99+' : item.badge}
                                            </Box>
                                        )}
                                    </Box>
                                    {/* Title */}
                                    <Typography
                                        sx={{
                                            fontFamily: "'Cairo', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '0.78rem',
                                            color: '#334155',
                                            textAlign: 'center',
                                            lineHeight: 1.3,
                                        }}
                                    >
                                        {item.title}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}

                {/* ══════════════════════════════════════════════
                    RECENT REQUESTS TABLE
                ══════════════════════════════════════════════ */}
                <Box
                    sx={{
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 1px 4px rgba(15, 23, 42, 0.06)',
                    }}
                >
                    {/* Table Header */}
                    <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        px={{ xs: 2.5, sm: 3 }}
                        py={2}
                        sx={{ borderBottom: '1px solid #F1F5F9' }}
                    >
                        <Box display="flex" alignItems="center" gap={1.5}>
                            <Box
                                sx={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '8px',
                                    bgcolor: '#EFF6FF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <History sx={{ fontSize: 17, color: colors.primary.main }} />
                            </Box>
                            <Typography
                                sx={{
                                    fontFamily: "'Cairo', sans-serif",
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    color: '#0F172A',
                                }}
                            >
                                أحدث طلبات الصيانة
                            </Typography>
                            {requests.length > 0 && (
                                <Box
                                    sx={{
                                        px: 1.25,
                                        py: 0.15,
                                        borderRadius: '999px',
                                        bgcolor: '#F1F5F9',
                                        border: '1px solid #E2E8F0',
                                    }}
                                >
                                    <Typography sx={{ fontFamily: "'Cairo', sans-serif", fontSize: '0.72rem', fontWeight: 700, color: '#64748B' }}>
                                        {requests.length}
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        <Button
                            size="small"
                            onClick={() => navigate('/requests')}
                            endIcon={<ArrowBack sx={{ fontSize: '14px !important', transform: 'rotate(180deg)' }} />}
                            sx={{
                                fontFamily: "'Cairo', sans-serif",
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                color: colors.primary.main,
                                '&:hover': { bgcolor: '#EFF6FF' },
                                borderRadius: '8px',
                            }}
                        >
                            عرض الكل
                        </Button>
                    </Box>

                    {/* Table Content */}
                    {requests.length === 0 ? (
                        <EmptyState
                            icon={<History sx={{ fontSize: 40, color: '#CBD5E1' }} />}
                            title="لا توجد طلبات حالياً"
                            description="لم يتم إنشاء أي طلبات صيانة بعد"
                            actionLabel={
                                (user?.role === 'EMPLOYEE' || user?.role === 'ADMIN')
                                    ? 'إنشاء طلب جديد'
                                    : undefined
                            }
                            onAction={
                                (user?.role === 'EMPLOYEE' || user?.role === 'ADMIN')
                                    ? () => navigate('/create-request')
                                    : undefined
                            }
                        />
                    ) : (
                        <Stack divider={<Divider sx={{ borderColor: '#F8FAFC' }} />}>
                            {requests.slice(0, 5).map((req) => {
                                const statusStyle = getStatusChipStyle(req.status);
                                const priorityInfo = getPriorityInfo(req.priority);

                                return (
                                    <Box
                                        key={req.id}
                                        onClick={() => navigate(`/requests/${req.id}`)}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            justifyContent: 'space-between',
                                            gap: { xs: 1.5, sm: 3 },
                                            px: { xs: 2, sm: 3 },
                                            py: { xs: 1.75, sm: 2.25 },
                                            cursor: 'pointer',
                                            transition: 'all 0.18s ease',
                                            borderLeft: '3px solid transparent',
                                            '&:hover': {
                                                bgcolor: '#F8FAFC',
                                                borderLeftColor: req.priority === 'URGENT' ? '#EF4444' : '#0F6FBF',
                                            },
                                        }}
                                    >
                                        {/* Avatar + Info */}
                                        <Box display="flex" alignItems="flex-start" gap={1.5} flex={1} minWidth={0}>
                                            {/* Requester Avatar */}
                                            <Avatar
                                                sx={{
                                                    width: { xs: 32, sm: 36 },
                                                    height: { xs: 32, sm: 36 },
                                                    fontSize: '0.75rem',
                                                    fontWeight: 700,
                                                    fontFamily: "'Cairo', sans-serif",
                                                    bgcolor: '#EFF6FF',
                                                    color: colors.primary.dark,
                                                    border: '1px solid #DBEAFE',
                                                    flexShrink: 0,
                                                    mt: 0.25,
                                                }}
                                            >
                                                {getInitials(req.requester?.fullName || '')}
                                            </Avatar>

                                            {/* Request Info */}
                                            <Box minWidth={0} flex={1}>

                                                {/* Line 1: Title + Priority badge */}
                                                <Box display="flex" alignItems="center" gap={0.75} mb={0.4} flexWrap="nowrap">
                                                    {req.priority === 'URGENT' && (
                                                        <Box
                                                            sx={{
                                                                width: 7,
                                                                height: 7,
                                                                borderRadius: '50%',
                                                                bgcolor: '#EF4444',
                                                                flexShrink: 0,
                                                                animation: 'dash-pulse 1.5s infinite',
                                                            }}
                                                        />
                                                    )}
                                                    <Typography
                                                        noWrap
                                                        sx={{
                                                            fontFamily: "'Cairo', sans-serif",
                                                            fontWeight: 700,
                                                            fontSize: { xs: '0.88rem', sm: '0.95rem' },
                                                            color: req.priority === 'URGENT' ? '#B91C1C' : '#0F172A',
                                                            lineHeight: 1.4,
                                                            flex: 1,
                                                            minWidth: 0,
                                                        }}
                                                    >
                                                        {req.title}
                                                    </Typography>
                                                    {priorityInfo && (
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: 0.4,
                                                                px: 0.8,
                                                                py: 0.15,
                                                                borderRadius: '5px',
                                                                bgcolor: priorityInfo.bg,
                                                                fontFamily: "'Tajawal', sans-serif",
                                                                fontSize: '0.68rem',
                                                                fontWeight: 700,
                                                                color: priorityInfo.color,
                                                                flexShrink: 0,
                                                                whiteSpace: 'nowrap',
                                                            }}
                                                        >
                                                            <FiberManualRecord sx={{ fontSize: 5 }} />
                                                            {priorityInfo.label}
                                                        </Box>
                                                    )}
                                                </Box>

                                                {/* Line 2: Request Number (desktop) + Location */}
                                                <Box display="flex" alignItems="center" gap={1} mb={0.3} flexWrap="wrap">
                                                    <Typography
                                                        sx={{
                                                            fontFamily: "'Cairo', sans-serif",
                                                            fontSize: '0.68rem',
                                                            fontWeight: 600,
                                                            color: '#94A3B8',
                                                            bgcolor: '#F8FAFC',
                                                            border: '1px solid #E2E8F0',
                                                            px: 0.75,
                                                            borderRadius: '4px',
                                                            display: { xs: 'none', sm: 'block' },
                                                            flexShrink: 0,
                                                            lineHeight: 1.6,
                                                        }}
                                                    >
                                                        #{req.requestNumber}
                                                    </Typography>
                                                    {(req.location || req.department) && (
                                                        <Typography
                                                            noWrap
                                                            sx={{
                                                                fontFamily: "'Tajawal', sans-serif",
                                                                fontSize: { xs: '0.75rem', sm: '0.78rem' },
                                                                color: '#64748B',
                                                                minWidth: 0,
                                                            }}
                                                        >
                                                            {req.location}{req.department && ` · ${req.department}`}
                                                        </Typography>
                                                    )}
                                                </Box>

                                                {/* Line 3: Requester + Technician */}
                                                <Box display="flex" alignItems="center" gap={0.6}>
                                                    <Typography
                                                        noWrap
                                                        sx={{
                                                            fontFamily: "'Tajawal', sans-serif",
                                                            fontSize: '0.72rem',
                                                            color: '#94A3B8',
                                                        }}
                                                    >
                                                        {req.requester?.fullName || 'غير معروف'}
                                                    </Typography>
                                                    {req.assignedTechnician && (
                                                        <>
                                                            <Box component="span" sx={{ color: '#CBD5E1', fontSize: '0.65rem' }}>·</Box>
                                                            <Typography
                                                                noWrap
                                                                sx={{
                                                                    fontFamily: "'Tajawal', sans-serif",
                                                                    fontSize: '0.72rem',
                                                                    color: colors.primary.main,
                                                                    fontWeight: 600,
                                                                }}
                                                            >
                                                                {req.assignedTechnician.fullName}
                                                            </Typography>
                                                        </>
                                                    )}
                                                </Box>

                                            </Box>
                                        </Box>

                                        {/* Right: Status + Date — always on the right */}
                                        <Box
                                            display="flex"
                                            flexDirection="column"
                                            alignItems="flex-end"
                                            gap={0.75}
                                            sx={{ flexShrink: 0 }}
                                        >
                                            {/* Status Badge */}
                                            <Chip
                                                label={
                                                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                                                        <FiberManualRecord sx={{ fontSize: '7px', color: statusStyle.dot }} />
                                                        {getStatusLabel(req.status)}
                                                    </Box>
                                                }
                                                size="small"
                                                sx={{
                                                    bgcolor: statusStyle.bg,
                                                    color: statusStyle.color,
                                                    border: `1px solid ${statusStyle.border}`,
                                                    fontFamily: "'Tajawal', sans-serif",
                                                    fontWeight: 700,
                                                    fontSize: '0.73rem',
                                                    height: 24,
                                                    borderRadius: '6px',
                                                    '& .MuiChip-label': { px: 1, display: 'flex', alignItems: 'center' },
                                                }}
                                            />

                                            {/* Date */}
                                            <Typography
                                                sx={{
                                                    fontFamily: "'Tajawal', sans-serif",
                                                    fontSize: '0.7rem',
                                                    color: '#94A3B8',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {formatDate(req.createdAt)}
                                            </Typography>
                                        </Box>

                                    </Box>
                                );
                            })}
                        </Stack>
                    )}
                </Box>

            </PageTransition>
        </PageContainer>
    );
};

export default Dashboard;
