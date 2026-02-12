import { useEffect, useState } from 'react';
import { 
    Box, 
    Typography, 
    Card, 
    CardContent, 
    Button, 
    Grid,
    Stack,
    Divider,
    Paper,
    useMediaQuery,
    useTheme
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
    Settings
} from '@mui/icons-material';
import { requestService, type Request } from '../services/requestService';
import TechnicianDashboard from './TechnicianDashboard';
import { socketService } from '../services/socketService';
import { formatDate } from '../utils/formatUtils';

import PageContainer from '../components/layout/PageContainer';
import QuickActionCard from '../components/common/QuickActionCard';
import api from '../services/api';
import { getStatusLabel } from '../utils/translationUtils';
import EmptyState from '../components/common/EmptyState';
import PageTransition from '../components/common/PageTransition';


const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [requests, setRequests] = useState<Request[]>([]);
    const [pendingTechCount, setPendingTechCount] = useState(0);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        if (user) {
            socketService.connect(user.id);
            socketService.onNewRequest((newReq) => {
                setRequests(prev => {
                    const exists = prev.some(r => r.id === newReq.id);
                    if (exists) {
                        return prev.map(r => r.id === newReq.id ? newReq : r);
                    }
                    return [newReq, ...prev];
                });
            });
            socketService.onRequestStatusUpdated((updatedReq) => {
                setRequests(prev => prev.map(r => r.id === updatedReq.id ? updatedReq : r));
            });
        }

        const fetchRequests = async () => {
            try {
                // Fetch recent requests for the list (limit 5 for performance)
                const data = await requestService.getAllRequests({ limit: 5 }); 
                setRequests(data.data || []);
            } catch (err) {
                console.error('Error fetching requests:', err);
            }
        };

        const init = async () => {
            await fetchRequests();
            if (user?.role === 'ADMIN') {
                // Fetch pending technicians count
                try {
                    const usersRes = await api.get('/auth/users');
                    const pending = usersRes.data.data.filter((u: User & { isActive: boolean }) => u.role === 'TECHNICIAN' && !u.isActive).length;
                    setPendingTechCount(pending);
                } catch (err) {
                    console.error('Error fetching users for badge:', err);
                }
            }
        };

        init();

        return () => {
            socketService.off('new_request');
            socketService.off('request_status_updated');
        };
    }, [user]);

    // Translation function moved to utils/translationUtils.ts
    // Quick Actions for Admin
    const quickActions = user?.role === 'ADMIN' ? [
        {
            title: 'طلب صيانة جديد',
            description: 'إنشاء طلب صيانة جديد للنظام',
            icon: <PostAdd />,
            onClick: () => navigate('/create-request'),
            color: '#2563EB',
        },
        {
            title: 'إدارة المستخدمين',
            description: 'إضافة وتعديل المستخدمين والفنيين',
            icon: <People />,
            onClick: () => navigate('/admin/users'),
            color: '#7C3AED',
            badge: pendingTechCount,
        },
        {
            title: 'إدارة المخزون',
            description: 'متابعة قطع الغيار والمخزون',
            icon: <Inventory />,
            onClick: () => navigate('/admin/inventory'),
            color: '#059669',
        },
        {
            title: 'التحليلات والتقارير',
            description: 'عرض الإحصائيات والتحليلات التفصيلية',
            icon: <Assessment />,
            onClick: () => navigate('/admin/analytics'),
            color: '#DC2626',
        },
        {
            title: 'الصيانة الوقائية',
            description: 'إدارة جداول الصيانة الدورية',
            icon: <CalendarMonth />,
            onClick: () => navigate('/admin/schedules'),
            color: '#D97706',
        },
    ] : [];

    if (user?.role === 'TECHNICIAN') {
        return <TechnicianDashboard />;
    }

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                {/* Hero Section */}
                <Box mb={{ xs: 3, sm: 4, md: 6 }}>
                    <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} alignItems="center">
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box>
                                <Typography 
                                    variant="h3" 
                                    fontWeight="800" 
                                    gutterBottom 
                                    sx={{ 
                                        fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                                        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', 
                                        WebkitBackgroundClip: 'text', 
                                        WebkitTextFillColor: 'transparent' 
                                    }}
                                >
                                    {user?.role === 'ADMIN' ? 'لوحة تحكم المسؤول' : 'مرحباً بك'}
                                </Typography>
                                <Typography 
                                    variant="h6" 
                                    color="text.secondary" 
                                    sx={{ 
                                        fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                                        opacity: 0.8, 
                                        fontWeight: 500, 
                                        mb: { xs: 2, sm: 3 } 
                                    }}
                                >
                                    نظام إدارة الصيانة - المستشفى الأهلي الخليل
                                </Typography>
                                {(user?.role === 'EMPLOYEE') && (
                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={() => navigate('/create-request')}
                                        startIcon={<Add />}
                                        fullWidth={isMobile}
                                        sx={{ 
                                            borderRadius: '14px', 
                                            px: { xs: 3, sm: 4 }, 
                                            py: 1.5,
                                            fontSize: { xs: '0.9rem', sm: '1rem' },
                                            boxShadow: '0 8px 16px rgba(5, 150, 105, 0.3)',
                                            textTransform: 'none'
                                        }}
                                    >
                                        طلب صيانة جديد
                                    </Button>
                                )}
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }} sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Box sx={{ transform: 'scale(1)' }}>
                                <Box 
                                    component="img" 
                                    src="/hero-image.jpg"
                                    sx={{ width: '100%', borderRadius: 6, boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>

                {/* Main Content */}
                <>
                    {/* Quick Actions Section */}
                    {user?.role === 'ADMIN' && quickActions.length > 0 && (
                        <Box mb={{ xs: 3, sm: 4, md: 6 }}>
                            <Typography 
                                variant="h5" 
                                fontWeight="800" 
                                mb={{ xs: 2, sm: 3 }}
                                sx={{ 
                                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 1 
                                }}
                            >
                                <Settings color="primary" />
                                الإجراءات السريعة
                            </Typography>
                            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
                                {quickActions.map((action, idx) => (
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                                        <QuickActionCard
                                            title={action.title}
                                            description={action.description}
                                            icon={action.icon}
                                            onClick={action.onClick}
                                            color={action.color}
                                            badge={action.badge}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    )}

                    {/* Recent Activity / Timeline */}
                    <Grid container spacing={{ xs: 2, sm: 3, md: 4 }}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Paper sx={{ borderRadius: { xs: '16px', sm: '20px', md: '24px' }, overflow: 'hidden', border: '1px solid #eee', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                                <Box p={{ xs: 2, sm: 2.5, md: 3 }} borderBottom="1px solid #eee" display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                                    <Typography variant="h6" fontWeight="800" display="flex" alignItems="center" gap={1}>
                                        <History color="primary" />
                                        أحدث الطلبات
                                    </Typography>
                                    <Button size="small" onClick={() => navigate('/requests')} variant="text">عرض الكل</Button>
                                </Box>
                                <Box sx={{ p: 0 }}>
                                    {requests.length === 0 ? (
                                        <EmptyState
                                            icon={<History sx={{ fontSize: 48 }} />}
                                            title="لا توجد طلبات حالياً"
                                            description="لم يتم إنشاء أي طلبات صيانة بعد"
                                            actionLabel={(user?.role === 'EMPLOYEE' || user?.role === 'ADMIN') ? 'إنشاء طلب جديد' : undefined}
                                            onAction={(user?.role === 'EMPLOYEE' || user?.role === 'ADMIN') ? () => navigate('/create-request') : undefined}
                                        />
                                    ) : (
                                        <Stack divider={<Divider />}>
                                            {requests.slice(0, 5).map((req) => (
                                                <Box 
                                                    key={req.id} 
                                                    p={{ xs: 2, sm: 2.5 }} 
                                                    onClick={() => navigate(`/requests/${req.id}`)}
                                                    sx={{ 
                                                        '&:hover': { bgcolor: 'gray.50' }, 
                                                        transition: '0.2s',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        flexDirection: { xs: 'column', sm: 'row' },
                                                        alignItems: { xs: 'flex-start', sm: 'center' },
                                                        justifyContent: 'space-between',
                                                        gap: { xs: 1.5, sm: 2 }
                                                    }}
                                                >
                                                    <Box flex={1}>
                                                        <Box display="flex" alignItems="center" gap={1.5} mb={0.5} flexWrap="wrap">
                                                            <Typography 
                                                                variant="caption" 
                                                                sx={{ 
                                                                    bgcolor: req.status === 'COMPLETED' ? 'success.light' : 
                                                                             req.status === 'IN_PROGRESS' ? 'warning.light' : 
                                                                             req.status === 'NEW' ? 'primary.light' : 'grey.100', 
                                                                    color: req.status === 'COMPLETED' ? 'success.dark' : 
                                                                           req.status === 'IN_PROGRESS' ? 'warning.dark' : 
                                                                           req.status === 'NEW' ? 'primary.dark' : 'grey.700', 
                                                                    px: 1, py: 0.25, 
                                                                    borderRadius: 1, 
                                                                    fontWeight: 'bold',
                                                                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                                                }}
                                                            >
                                                                #{req.requestNumber}
                                                            </Typography>
                                                            <Typography fontWeight="700" variant="body1" sx={{ fontSize: { xs: '0.95rem', sm: '1rem' } }}>{req.title}</Typography>
                                                        </Box>
                                                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.85rem', sm: '0.875rem' } }}>
                                                            {req.location} {req.department && ` • ${req.department}`}
                                                        </Typography>
                                                        <Stack direction="row" spacing={1} mt={0.5} flexWrap="wrap" useFlexGap>
                                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                                                                <strong>مقدم الطلب:</strong> {req.requester?.fullName || 'غير معروف'}
                                                            </Typography>
                                                            {req.assignedTechnician && (
                                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                                                                    <strong>• الفني:</strong> {req.assignedTechnician.fullName}
                                                                </Typography>
                                                            )}
                                                        </Stack>
                                                    </Box>
                                                    <Box textAlign="left" sx={{ minWidth: { xs: '100%', sm: 100 }, display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, alignItems: { xs: 'center', sm: 'flex-end' }, justifyContent: { xs: 'space-between', sm: 'flex-start' }, gap: 1 }}>
                                                        <Typography 
                                                            variant="caption" 
                                                            sx={{ 
                                                                px: 1.5, py: 0.5, 
                                                                borderRadius: 2, 
                                                                bgcolor: req.status === 'COMPLETED' ? 'success.light' : req.status === 'IN_PROGRESS' ? 'warning.light' : req.status === 'NEW' ? 'primary.light' : 'grey.100',
                                                                color: req.status === 'COMPLETED' ? 'success.dark' : req.status === 'IN_PROGRESS' ? 'warning.dark' : req.status === 'NEW' ? 'primary.dark' : 'grey.700',
                                                                fontWeight: 'bold',
                                                                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                                                whiteSpace: 'nowrap'
                                                            }}
                                                        >
                                                            {getStatusLabel(req.status)}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}>
                                                            {formatDate(req.createdAt)}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            ))}
                                        </Stack>
                                    )}
                                </Box>
                            </Paper>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card sx={{ 
                                bgcolor: 'primary.dark', 
                                color: 'white', 
                                borderRadius: { xs: '16px', sm: '20px', md: '24px' }, 
                                position: 'relative', 
                                overflow: 'hidden', 
                                height: isMobile ? 'auto' : '100%',
                                minHeight: isMobile ? 0 : 300
                            }}>
                                <Box sx={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
                                <Box sx={{ position: 'absolute', bottom: -20, left: -20, width: 100, height: 100, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
                                
                                <CardContent sx={{ 
                                    p: { xs: 2.5, sm: 3.5, md: 4 }, 
                                    height: '100%', 
                                    display: 'flex', 
                                    flexDirection: isMobile ? 'row' : 'column', 
                                    justifyContent: isMobile ? 'space-between' : 'center',
                                    alignItems: isMobile ? 'center' : 'stretch',
                                    gap: 2
                                }}>
                                    <Box>
                                        <Typography variant="h6" fontWeight="800" gutterBottom={!isMobile} sx={{ fontSize: { xs: '1.1rem', sm: '1.4rem', md: '1.5rem' }, mb: isMobile ? 0.5 : 2 }}>
                                            نظام المساعدة
                                        </Typography>
                                        {!isMobile && (
                                            <Typography variant="body2" sx={{ opacity: 0.8, mb: { xs: 3, sm: 3.5, md: 4 }, lineHeight: 1.8, fontSize: { xs: '0.85rem', sm: '0.9rem', md: '0.875rem' } }}>
                                                هل تواجه مشكلة فنية في استخدام النظام؟ يمكنك التواصل مع قسم الدعم الفني مباشرة أو مراجعة دليل الاستخدام.
                                            </Typography>
                                        )}
                                        {isMobile && (
                                            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>
                                                هل تواجه مشكلة فنية؟
                                            </Typography>
                                        )}
                                    </Box>
                                    <Button 
                                        variant="contained" 
                                        size={isMobile ? "small" : "large"}
                                        sx={{ 
                                            bgcolor: 'white', 
                                            color: 'primary.dark', 
                                            '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                                            borderRadius: '12px',
                                            fontWeight: 'bold',
                                            fontSize: { xs: '0.8rem', sm: '0.95rem', md: '1rem' },
                                            whiteSpace: 'nowrap',
                                            minWidth: 'auto',
                                            px: 3
                                        }}
                                    >
                                        {isMobile ? 'طلب مساعدة' : 'طلب مساعدة فنية'}
                                    </Button>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </>
            </PageTransition>
        </PageContainer>
    );
};

export default Dashboard;
