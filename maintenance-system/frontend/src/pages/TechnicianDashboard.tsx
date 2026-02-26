import { useEffect, useState } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Chip,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Stack,
    IconButton,
    Tooltip,
    Tabs,
    Tab,
    InputAdornment
} from '@mui/material';
import { useAuthStore } from '../store/authStore';
import { formatDate } from '../utils/formatUtils';
import {
    Build,
    CheckCircle,
    AssignmentInd,
    Inventory,
    CalendarMonth,
    History,
    Search,
    Close
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { socketService } from '../services/socketService';
import { type Request, requestService } from '../services/requestService';
import { sparePartService, type SparePart } from '../services/sparePartService';
import StatCard from '../components/common/StatCard';
import PageContainer from '../components/layout/PageContainer';
import EmptyState from '../components/common/EmptyState';
import PageTransition from '../components/common/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';

const TechnicianDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [requests, setRequests]               = useState<Request[]>([]);
    const [loading, setLoading]                 = useState(true);
    const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [statusUpdate, setStatusUpdate]       = useState({ status: '', notes: '' });
    const [actionLoading, setActionLoading]     = useState(false);
    const [filterTab, setFilterTab]             = useState(0);
    const [searchQuery, setSearchQuery]         = useState('');

    const [openPartDialog, setOpenPartDialog]   = useState(false);
    const [availableParts, setAvailableParts]   = useState<SparePart[]>([]);
    const [selectedPart, setSelectedPart]       = useState('');
    const [partQuantity, setPartQuantity]       = useState(1);
    const [submittingPart, setSubmittingPart]   = useState(false);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const data = await requestService.getAllRequests();
            setRequests(data.requests as Request[]);
        } catch (err: unknown) {
            console.error('Error fetching requests:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            socketService.connect(user.id);
            socketService.onNewAssignment((newReq) => {
                setRequests(prev => {
                    const exists = prev.some(r => r.id === newReq.id);
                    return exists ? prev.map(r => r.id === newReq.id ? newReq : r) : [newReq, ...prev];
                });
            });
            socketService.onRequestStatusUpdated((updatedReq) => {
                setRequests(prev => prev.map(r => r.id === updatedReq.id ? updatedReq : r));
            });
        }
        fetchRequests();
        return () => {
            socketService.off('new_assignment');
            socketService.off('request_status_updated');
        };
    }, [user]);

    const handleOpenUpdate = (request: Request) => {
        setSelectedRequest(request);
        setStatusUpdate({ status: request.status, notes: '' });
        setUpdateDialogOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (!selectedRequest) return;
        try {
            setActionLoading(true);
            await requestService.updateRequestStatus(selectedRequest.id, statusUpdate.status, statusUpdate.notes);
            setUpdateDialogOpen(false);
            fetchRequests();
        } catch (err: unknown) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleQuickAction = async (requestId: string, newStatus: string) => {
        try {
            setActionLoading(true);
            await requestService.updateRequestStatus(requestId, newStatus, 'تم التحديث عبر الإجراء السريع');
            fetchRequests();
        } catch (err: unknown) {
            console.error('Quick action error:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleAcceptRequest = async (requestId: string) => {
        if (!user) return;
        try {
            setActionLoading(true);
            await requestService.updateRequestAssignment(requestId, user.id);
            fetchRequests();
        } catch (err: unknown) {
            console.error('Accept request error:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleOpenAddPart = async (request: Request) => {
        setSelectedRequest(request);
        setOpenPartDialog(true);
        try {
            const res = await sparePartService.getAllSpareParts();
            setAvailableParts(res.data || []);
        } catch (err) {
            console.error('Error fetching parts:', err);
        }
    };

    const handleAddPartUsage = async () => {
        if (!selectedRequest || !selectedPart || partQuantity <= 0) return;
        try {
            setSubmittingPart(true);
            await sparePartService.addPartUsage({ requestId: selectedRequest.id, partId: selectedPart, quantity: partQuantity });
            setOpenPartDialog(false);
            setPartQuantity(1);
            setSelectedPart('');
            fetchRequests();
        } catch (err) {
            console.error('Error adding part:', err);
        } finally {
            setSubmittingPart(false);
        }
    };

    const getStatusColor = (status: string): 'info' | 'primary' | 'warning' | 'success' | 'default' => {
        switch (status) {
            case 'NEW':         return 'info';
            case 'APPROVED':    return 'primary';
            case 'IN_PROGRESS': return 'warning';
            case 'COMPLETED':   return 'success';
            default:            return 'default';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'NEW':         return 'جديد';
            case 'APPROVED':    return 'معتمد';
            case 'IN_PROGRESS': return 'قيد التنفيذ';
            case 'COMPLETED':   return 'مكتمل';
            case 'ON_HOLD':     return 'معلق';
            default:            return status;
        }
    };

    const getPriorityLabel = (p: string) =>
        p === 'URGENT' ? 'طاريء' : p === 'HIGH' ? 'مرتفع' : p === 'MEDIUM' ? 'متوسط' : 'عادي';

    const getPriorityColor = (p: string): 'error' | 'warning' | 'default' =>
        p === 'URGENT' ? 'error' : p === 'HIGH' ? 'warning' : 'default';

    const summaryStats = [
        { title: 'المهام المعلقة', value: (requests || []).filter(r => r.status === 'NEW' || r.status === 'APPROVED').length, icon: <AssignmentInd fontSize="large" />, color: '#3b82f6' },
        { title: 'قيد التنفيذ',    value: (requests || []).filter(r => r.status === 'IN_PROGRESS').length,                  icon: <Build fontSize="large" />,         color: '#f59e0b' },
        { title: 'تم إنجازها',     value: (requests || []).filter(r => r.status === 'COMPLETED').length,                   icon: <CheckCircle fontSize="large" />,   color: '#10b981' },
    ];

    const filteredRequests = (requests || []).filter(req => {
        const matchesSearch =
            req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.requestNumber.toString().includes(searchQuery);
        if (!matchesSearch) return false;
        if (filterTab === 1) return req.status === 'NEW' || req.status === 'APPROVED';
        if (filterTab === 2) return req.status === 'IN_PROGRESS';
        if (filterTab === 3) return req.status === 'COMPLETED';
        return true;
    });

    /* ─── Quick action row shared between card and table ─── */
    const ActionButtons = ({ req }: { req: Request }) => (
        <Box display="flex" gap={1} flexWrap="wrap" onClick={(e) => e.stopPropagation()}>
            {req.status === 'NEW' && (
                <Button variant="contained" size="small" disabled={actionLoading}
                    onClick={(e) => { e.stopPropagation(); handleAcceptRequest(req.id); }}
                    sx={{ borderRadius: '8px', fontWeight: 700, fontSize: '0.74rem', py: 0.4 }}>
                    قبول المهمة
                </Button>
            )}
            {req.status === 'APPROVED' && (
                <Button variant="contained" size="small" color="warning" disabled={actionLoading}
                    onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'IN_PROGRESS'); }}
                    sx={{ borderRadius: '8px', fontWeight: 700, fontSize: '0.74rem', py: 0.4 }}>
                    بدء التنفيذ
                </Button>
            )}
            {req.status === 'IN_PROGRESS' && (
                <>
                    <Button variant="contained" size="small" color="success" disabled={actionLoading}
                        onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'COMPLETED'); }}
                        sx={{ borderRadius: '8px', fontWeight: 700, fontSize: '0.74rem', py: 0.4 }}>
                        ✓ إتمام
                    </Button>
                    <Button variant="outlined" size="small" color="secondary" disabled={actionLoading}
                        onClick={(e) => { e.stopPropagation(); handleOpenAddPart(req); }}
                        sx={{ borderRadius: '8px', fontWeight: 700, fontSize: '0.74rem', py: 0.4 }}>
                        قطع غيار
                    </Button>
                </>
            )}
            <Button variant="outlined" size="small" disabled={actionLoading}
                onClick={(e) => { e.stopPropagation(); handleOpenUpdate(req); }}
                sx={{ borderRadius: '8px', fontSize: '0.74rem', py: 0.4 }}>
                تحديث
            </Button>
        </Box>
    );

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                {/* Header */}
                <Box mb={4} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={2}>
                    <Box>
                        <Typography variant="h5" fontWeight="800" gutterBottom
                            sx={{ background: 'linear-gradient(45deg, #2563EB 30%, #4F46E5 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Build fontSize="inherit" sx={{ color: '#2563EB' }} />
                            لوحة تحكم الفني
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            مرحباً بك، تابع مهام الصيانة والطلبات الجديدة
                        </Typography>
                    </Box>
                </Box>

                {/* Stats */}
                <Grid container spacing={2} mb={4}>
                    {summaryStats.map((stat, idx) => (
                        <Grid size={{ xs: 12, sm: 4 }} key={idx}
                            component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * idx }}>
                            <StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} loading={loading} />
                        </Grid>
                    ))}
                </Grid>

                {/* Quick Access */}
                <Box mb={4} component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom mb={1.5} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Inventory color="action" fontSize="small" />
                        أدوات سريعة
                    </Typography>
                    <Grid container spacing={2}>
                        {[
                            { label: 'المخزون وقطع الغيار', sub: 'فحص توفر القطع وطلبها', icon: <Inventory fontSize="medium" />, path: '/admin/inventory', iconBg: 'primary.50', iconColor: 'primary.main' },
                            { label: 'جدول الصيانة', sub: 'المهام المجدولة دورياً', icon: <CalendarMonth fontSize="medium" />, path: '/admin/schedules', iconBg: 'secondary.50', iconColor: 'secondary.main' },
                        ].map((item, i) => (
                            <Grid size={{ xs: 12, sm: 6 }} key={i}>
                                <Button fullWidth variant="outlined" onClick={() => navigate(item.path)}
                                    sx={{
                                        p: 2.5, justifyContent: 'flex-start', borderRadius: '16px',
                                        border: '1px solid', borderColor: 'divider', color: 'text.primary',
                                        bgcolor: 'background.paper', transition: 'all 0.25s ease',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.03)',
                                        '&:hover': { transform: 'translateY(-3px)', borderColor: 'primary.main', boxShadow: '0 10px 24px rgba(37,99,235,0.10)' }
                                    }}>
                                    <Box sx={{ p: 1.25, borderRadius: '10px', bgcolor: item.iconBg, mr: 2, color: item.iconColor }}>
                                        {item.icon}
                                    </Box>
                                    <Box textAlign="left">
                                        <Typography variant="subtitle2" fontWeight="800">{item.label}</Typography>
                                        <Typography variant="caption" color="text.secondary">{item.sub}</Typography>
                                    </Box>
                                </Button>
                            </Grid>
                        ))}
                    </Grid>
                </Box>

                {/* Tasks panel */}
                <Paper component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                    sx={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>

                    {/* Toolbar */}
                    <Box p={{ xs: 2, md: 3 }} borderBottom="1px solid" borderColor="divider"
                        display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={2}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1.5}>
                            <Typography variant="subtitle1" fontWeight="800" display="flex" alignItems="center" gap={1}>
                                <AssignmentInd color="primary" fontSize="small" />
                                قائمة المهام
                            </Typography>
                            <Tabs value={filterTab} onChange={(_, v) => setFilterTab(v)} variant="scrollable" scrollButtons="auto"
                                sx={{
                                    minHeight: 36,
                                    '& .MuiTab-root': { minHeight: 36, fontWeight: 700, borderRadius: 1.5, textTransform: 'none', px: 1.5, fontSize: '0.8rem' },
                                    '& .Mui-selected': { bgcolor: 'primary.main', color: '#fff !important' },
                                    '& .MuiTabs-indicator': { display: 'none' },
                                }}>
                                <Tab label="الكل" />
                                <Tab label="جديد / معلق" />
                                <Tab label="قيد التنفيذ" />
                                <Tab label="مكتمل" />
                            </Tabs>
                        </Stack>
                        <TextField placeholder="بحث في المهام..." size="small"
                            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                                sx: { borderRadius: '10px', bgcolor: 'background.default', '& fieldset': { border: 'none' } }
                            }}
                            sx={{ width: { xs: '100%', md: 280 } }}
                        />
                    </Box>

                    {loading && requests.length === 0 ? (
                        <Box p={8} textAlign="center"><CircularProgress /></Box>
                    ) : filteredRequests.length === 0 ? (
                        <Box sx={{ p: 4 }}>
                            <EmptyState
                                icon={<History sx={{ fontSize: 48, color: 'inherit' }} />}
                                title="لا توجد مهام"
                                description={searchQuery ? 'لم يتم العثور على نتائج للبحث' : 'ليس لديك مهام معينة حالياً.'}
                            />
                        </Box>
                    ) : (
                        <>
                            {/* ── Mobile cards: xs / sm ── */}
                            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5, p: 2 }}>
                                <AnimatePresence mode="popLayout">
                                    {filteredRequests.map((req) => (
                                        <Box
                                            component={motion.div} layout key={req.id}
                                            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}
                                            onClick={() => navigate(`/requests/${req.id}`)}
                                            sx={{
                                                bgcolor: 'background.paper', borderRadius: '14px',
                                                border: '1px solid', borderColor: 'divider',
                                                p: 2, cursor: 'pointer', transition: 'all 0.2s',
                                                '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.07)', borderColor: 'primary.light' },
                                            }}
                                        >
                                            {/* Row 1: number + date + chips */}
                                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1} flexWrap="wrap" gap={0.75}>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <Typography variant="caption" fontWeight={800}
                                                        sx={{ bgcolor: 'primary.light', color: 'primary.dark', px: 1, py: 0.2, borderRadius: 1 }}>
                                                        #{req.requestNumber}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">{formatDate(req.createdAt)}</Typography>
                                                </Box>
                                                <Box display="flex" gap={0.5}>
                                                    <Chip label={getPriorityLabel(req.priority)} size="small" color={getPriorityColor(req.priority)} sx={{ fontWeight: 700, borderRadius: '7px', fontSize: '0.68rem', height: 22 }} />
                                                    <Chip label={getStatusLabel(req.status)} color={getStatusColor(req.status)} size="small" sx={{ fontWeight: 700, borderRadius: '7px', fontSize: '0.68rem', height: 22 }} />
                                                </Box>
                                            </Box>

                                            {/* Row 2: title */}
                                            <Typography variant="body2" fontWeight={700} mb={0.5} sx={{ lineHeight: 1.4 }}>
                                                {req.title}
                                            </Typography>

                                            {/* Row 3: location + requester */}
                                            <Box display="flex" flexWrap="wrap" gap={1.5} mb={1.5}>
                                                <Typography variant="caption" color="text.secondary">
                                                    📍 {req.location}{req.floor ? ` | طابق ${req.floor}` : ''}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    👤 {req.requester?.fullName || 'غير معروف'}
                                                    {req.requester?.department && ` · ${req.requester.department}`}
                                                </Typography>
                                            </Box>

                                            {/* Row 4: actions */}
                                            <ActionButtons req={req} />
                                        </Box>
                                    ))}
                                </AnimatePresence>
                            </Box>

                            {/* ── Desktop table: md+ ── */}
                            <TableContainer sx={{ maxHeight: 600, display: { xs: 'none', md: 'block' } }}>
                                <Table stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>رقم الطلب</TableCell>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>مقدم الطلب</TableCell>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>العنوان والموقع</TableCell>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الأولوية</TableCell>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الحالة</TableCell>
                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default', width: 240 }}>الإجراء السريع</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        <AnimatePresence mode="popLayout">
                                            {filteredRequests.map((req) => (
                                                <TableRow component={motion.tr} layout
                                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}
                                                    key={req.id} hover
                                                    onClick={() => navigate(`/requests/${req.id}`)}
                                                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight="700"
                                                            sx={{ bgcolor: 'primary.light', color: 'primary.dark', width: 'fit-content', px: 1, py: 0.4, borderRadius: 1 }}>
                                                            #{req.requestNumber}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>{formatDate(req.createdAt)}</Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight="600">{req.requester?.fullName || 'غير معروف'}</Typography>
                                                        {req.requester?.department && <Typography variant="caption" color="text.secondary" display="block">{req.requester.department}</Typography>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight="700">
                                                            {req.title}
                                                            {req.title.includes('[صيانة وقائية]') && (
                                                                <Chip label="وقائية" size="small" color="info" variant="outlined" sx={{ ml: 1, height: 20, fontSize: '0.65rem' }} />
                                                            )}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {req.location}{req.floor ? ` | طابق ${req.floor}` : ''}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip label={getPriorityLabel(req.priority)} size="small" color={getPriorityColor(req.priority)} sx={{ fontWeight: 'bold', borderRadius: '8px' }} />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip label={getStatusLabel(req.status)} color={getStatusColor(req.status)} size="small" sx={{ fontWeight: 'bold', borderRadius: '8px' }} />
                                                    </TableCell>
                                                    <TableCell onClick={(e) => e.stopPropagation()}>
                                                        <Stack direction="row" spacing={1} flexWrap="wrap">
                                                            {req.status === 'NEW' && (
                                                                <Button variant="contained" size="small" disabled={actionLoading}
                                                                    onClick={(e) => { e.stopPropagation(); handleAcceptRequest(req.id); }}
                                                                    sx={{ borderRadius: '8px', fontWeight: 'bold', minWidth: 70 }}>
                                                                    قبول
                                                                </Button>
                                                            )}
                                                            {req.status === 'APPROVED' && (
                                                                <Button variant="contained" size="small" color="warning" disabled={actionLoading}
                                                                    onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'IN_PROGRESS'); }}
                                                                    sx={{ borderRadius: '8px', fontWeight: 'bold', minWidth: 70 }}>
                                                                    بدء
                                                                </Button>
                                                            )}
                                                            {req.status === 'IN_PROGRESS' && (
                                                                <>
                                                                    <Tooltip title="إتمام المهمة">
                                                                        <Box component="span">
                                                                            <IconButton color="success" disabled={actionLoading}
                                                                                onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'COMPLETED'); }}
                                                                                sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: 'success.light', color: 'success.dark', '&:hover': { bgcolor: 'success.main', color: 'white' } }}>
                                                                                <CheckCircle fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    </Tooltip>
                                                                    <Tooltip title="طلب قطع غيار">
                                                                        <Box component="span">
                                                                            <IconButton color="secondary"
                                                                                onClick={(e) => { e.stopPropagation(); handleOpenAddPart(req); }}
                                                                                sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: 'secondary.light', color: 'secondary.dark', '&:hover': { bgcolor: 'secondary.main', color: 'white' } }}>
                                                                                <Inventory fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    </Tooltip>
                                                                </>
                                                            )}
                                                            <Button variant="outlined" size="small"
                                                                onClick={(e) => { e.stopPropagation(); handleOpenUpdate(req); }}
                                                                sx={{ borderRadius: '8px', minWidth: 56 }}>
                                                                تحديث
                                                            </Button>
                                                        </Stack>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </AnimatePresence>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </Paper>
            </PageTransition>

            {/* Status Update Modal */}
            <Dialog open={updateDialogOpen} onClose={() => setUpdateDialogOpen(false)} fullWidth maxWidth="sm"
                PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}>
                <DialogTitle sx={{ fontWeight: '800', pt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Build color="primary" />
                        </Box>
                        تحديث الطلب #{selectedRequest?.requestNumber}
                    </Box>
                    <IconButton onClick={() => setUpdateDialogOpen(false)} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box mt={2} display="flex" flexDirection="column" gap={3}>
                        <TextField select fullWidth label="الحالة الحالية"
                            value={statusUpdate.status}
                            onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                            InputProps={{ sx: { borderRadius: '12px' } }}>
                            <MenuItem value="APPROVED">معتمد</MenuItem>
                            <MenuItem value="IN_PROGRESS">قيد التنفيذ</MenuItem>
                            <MenuItem value="ON_HOLD">معلق</MenuItem>
                            <MenuItem value="COMPLETED">مكتمل</MenuItem>
                        </TextField>
                        <TextField fullWidth multiline rows={4} label="ملاحظات العمل / وصف الإصلاح"
                            value={statusUpdate.notes}
                            onChange={(e) => setStatusUpdate({ ...statusUpdate, notes: e.target.value })}
                            placeholder="صف ما تم إنجازه..."
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setUpdateDialogOpen(false)} color="inherit" sx={{ borderRadius: '10px', fontWeight: 'bold' }}>إلغاء</Button>
                    <Button variant="contained" onClick={handleUpdateStatus} disabled={actionLoading}
                        sx={{ px: 4, borderRadius: '10px', bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' } }}>
                        {actionLoading ? <CircularProgress size={22} color="inherit" /> : 'حفظ التحديث'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Add Spare Part Dialog */}
            <Dialog open={openPartDialog} onClose={() => setOpenPartDialog(false)} fullWidth maxWidth="xs"
                PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: 'warning.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Inventory color="warning" />
                    </Box>
                    إضافة قطع غيار
                </DialogTitle>
                <DialogContent>
                    <Box mt={2} display="flex" flexDirection="column" gap={2}>
                        <TextField select fullWidth label="اختر القطعة"
                            value={selectedPart} onChange={(e) => setSelectedPart(e.target.value)}
                            InputProps={{ sx: { borderRadius: '12px' } }}>
                            {availableParts.map((part) => (
                                <MenuItem key={part.id} value={part.id}>{part.name} ({part.stock} {part.unit})</MenuItem>
                            ))}
                        </TextField>
                        <TextField fullWidth type="number" label="الكمية"
                            value={partQuantity} onChange={(e) => setPartQuantity(Number(e.target.value))}
                            inputProps={{ min: 1 }} InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenPartDialog(false)} sx={{ borderRadius: '10px', fontWeight: 'bold' }}>إلغاء</Button>
                    <Button variant="contained" onClick={handleAddPartUsage}
                        disabled={submittingPart || !selectedPart || partQuantity < 1}
                        sx={{ borderRadius: '10px', px: 3 }}>
                        {submittingPart ? <CircularProgress size={20} /> : 'إضافة'}
                    </Button>
                </DialogActions>
            </Dialog>
        </PageContainer>
    );
};

export default TechnicianDashboard;
