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
    InputAdornment,
    Card,
    CardContent,
    Divider,
    useMediaQuery,
    useTheme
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
    const [requests, setRequests] = useState<Request[]>([]);
    const [loading, setLoading] = useState(true);
    const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [statusUpdate, setStatusUpdate] = useState({ status: '', notes: '' });
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [actionLoading, setActionLoading] = useState(false);
    const [filterTab, setFilterTab] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');

    // Spare Parts Quick Add State
    const [openPartDialog, setOpenPartDialog] = useState(false);
    const [availableParts, setAvailableParts] = useState<SparePart[]>([]);
    const [selectedPart, setSelectedPart] = useState('');
    const [partQuantity, setPartQuantity] = useState(1);
    const [submittingPart, setSubmittingPart] = useState(false);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const data = await requestService.getAllRequests();
            setRequests(data.data as Request[]);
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
                console.log('New assignment received via socket:', newReq);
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

        fetchRequests();

        return () => {
            socketService.off('new_assignment');
            socketService.off('request_status_updated');
        };
    }, [user]);

    const handleOpenUpdate = (request: Request) => {
        setSelectedRequest(request);
        // If status is NEW, default to APPROVED in the dropdown to avoid empty selection
        const initialStatus = request.status === 'NEW' ? 'APPROVED' : request.status;
        setStatusUpdate({ status: initialStatus, notes: '' });
        setUpdateDialogOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (!selectedRequest) return;
        try {
            setActionLoading(true);
            await requestService.updateRequestStatus(
                selectedRequest.id, 
                statusUpdate.status, 
                statusUpdate.notes
            );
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
            // Backend automatically sets status to APPROVED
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
            await sparePartService.addPartUsage({
                requestId: selectedRequest.id,
                partId: selectedPart,
                quantity: partQuantity
            });
            setOpenPartDialog(false);
            setPartQuantity(1);
            setSelectedPart('');
            fetchRequests(); // Refresh to potentially show updated cost or status if relevant
        } catch (err) {
            console.error('Error adding part:', err);
        } finally {
            setSubmittingPart(false);
        }
    };

    const getStatusColor = (status: string): "info" | "primary" | "warning" | "success" | "default" => {
        switch (status) {
            case 'NEW': return 'info';
            case 'APPROVED': return 'primary';
            case 'IN_PROGRESS': return 'warning';
            case 'COMPLETED': return 'success';
            case 'ON_HOLD': return 'default';
            default: return 'default';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'NEW': return 'جديد';
            case 'APPROVED': return 'معتمد';
            case 'IN_PROGRESS': return 'قيد التنفيذ';
            case 'COMPLETED': return 'مكتمل';
            case 'ON_HOLD': return 'معلق';
            default: return status;
        }
    };

    const summaryStats = [
        { title: 'المهام المعلقة', value: requests.filter(r => r.status === 'NEW' || r.status === 'APPROVED').length, icon: <AssignmentInd fontSize="large" />, color: '#3b82f6' },
        { title: 'قيد التنفيذ', value: requests.filter(r => r.status === 'IN_PROGRESS').length, icon: <Build fontSize="large" />, color: '#f59e0b' },
        { title: 'تم إنجازها', value: requests.filter(r => r.status === 'COMPLETED').length, icon: <CheckCircle fontSize="large" />, color: '#10b981' },
    ];

    const filteredRequests = requests.filter(req => {
        const matchesSearch = 
            req.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            req.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.requestNumber.toString().includes(searchQuery);

        if (!matchesSearch) return false;

        if (filterTab === 0) return true; // All
        if (filterTab === 1) return req.status === 'NEW' || req.status === 'APPROVED'; // Pending Assignment/Approval
        if (filterTab === 2) return req.status === 'IN_PROGRESS'; // In Progress
        if (filterTab === 3) return req.status === 'COMPLETED'; // Completed
        return true;
    });

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                    <Box mb={5} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={3}>
                        <Box>
                             <Typography variant="h4" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #2563EB 30%, #4F46E5 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Build fontSize="inherit" sx={{ color: '#2563EB' }} />
                                لوحة تحكم الفني
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                مرحباً بك، تابع مهام الصيانة والطلبات الجديدة
                            </Typography>
                        </Box>
                        {/* Add Date/Time or extra actions here if needed */}
                    </Box>

                    {/* Stats Section */}
                    <Grid container spacing={3} mb={5}>
                        {summaryStats.map((stat, idx) => (
                            <Grid size={{ xs: 12, md: 4 }} key={idx} component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * idx }}>
                                <StatCard 
                                    title={stat.title}
                                    value={stat.value}
                                    icon={stat.icon}
                                    color={stat.color}
                                    loading={loading}
                                />
                            </Grid>
                        ))}
                    </Grid>
                    
                    {/* Quick Access */}
                    <Box mb={5} component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom mb={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Inventory color="action" fontSize="small" />
                            أدوات سريعة
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    onClick={() => navigate('/admin/inventory')}
                                    sx={{ 
                                        p: { xs: 2, sm: 3 }, 
                                        justifyContent: 'flex-start',
                                        borderRadius: '20px',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        color: 'text.primary',
                                        bgcolor: 'background.paper',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            borderColor: 'primary.main',
                                            boxShadow: '0 12px 24px rgba(37, 99, 235, 0.1)',
                                            bgcolor: 'white'
                                        }
                                    }}
                                >
                                    <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'primary.50', mr: 2, color: 'primary.main' }}>
                                        <Inventory fontSize="medium" />
                                    </Box>
                                    <Box textAlign="left">
                                        <Typography variant="subtitle1" fontWeight="800">المخزون وقطع الغيار</Typography>
                                        <Typography variant="body2" color="text.secondary">فحص توفر القطع وطلبها</Typography>
                                    </Box>
                                </Button>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    onClick={() => navigate('/admin/schedules')}
                                    sx={{ 
                                        p: { xs: 2, sm: 3 }, 
                                        justifyContent: 'flex-start',
                                        borderRadius: '20px',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        color: 'text.primary',
                                        bgcolor: 'background.paper',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            borderColor: 'secondary.main',
                                            boxShadow: '0 12px 24px rgba(16, 185, 129, 0.1)', // Greenish tint for schedule
                                            bgcolor: 'white'
                                        }
                                    }}
                                >
                                    <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: 'secondary.50', mr: 2, color: 'secondary.main' }}>
                                        <CalendarMonth fontSize="medium" />
                                    </Box>
                                    <Box textAlign="left">
                                        <Typography variant="subtitle1" fontWeight="800">جدول الصيانة</Typography>
                                        <Typography variant="body2" color="text.secondary">المهام المجدولة دورياً</Typography>
                                    </Box>
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>

                    <Paper component={motion.div} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} sx={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 24px rgba(0,0,0,0.02)' }}>
                        {/* Toolbar */}
                        <Box p={3} borderBottom="1px solid" borderColor="divider" display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems="center" gap={3}>
                             <Stack 
                                direction={{ xs: 'column', sm: 'row' }} 
                                alignItems={{ xs: 'stretch', sm: 'center' }} 
                                spacing={2} 
                                sx={{ width: { xs: '100%', md: 'auto' } }}
                            >
                                <Typography variant="h6" fontWeight="800" display="flex" alignItems="center" gap={1}>
                                    <AssignmentInd color="primary" />
                                    قائمة المهام
                                </Typography>
                                <Tabs 
                                    value={filterTab} 
                                    onChange={(_, v) => setFilterTab(v)} 
                                    variant="scrollable"
                                    scrollButtons="auto"
                                    sx={{ 
                                        minHeight: 40,
                                        '& .MuiTab-root': { minHeight: 40, fontWeight: 700, borderRadius: 2, textTransform: 'none', px: 2 },
                                        '& .Mui-selected': { bgcolor: 'primary.main', color: '#ffffff !important' },
                                        '& .MuiTabs-indicator': { display: 'none' }
                                    }}
                                >
                                    <Tab label="الكل" />
                                    <Tab label="جديد / معلق" />
                                    <Tab label="قيد التنفيذ" />
                                    <Tab label="مكتمل" />
                                </Tabs>
                            </Stack>
                            <TextField
                                placeholder="بحث في المهام..."
                                size="small"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                                    sx: { borderRadius: '12px', bgcolor: 'background.default', '& fieldset': { border: 'none' } }
                                }}
                                sx={{ width: { xs: '100%', md: 300 } }}
                            />
                        </Box>
                        
                        {loading && requests.length === 0 ? (
                             <Box p={8} textAlign="center">
                                <CircularProgress />
                            </Box>
                        ) : filteredRequests.length === 0 ? (
                            <Box sx={{ p: 4 }}>
                                <EmptyState
                                    icon={<History sx={{ fontSize: 48, color: 'inherit' }} />}
                                    title="لا توجد مهام"
                                    description={searchQuery ? "لم يتم العثور على نتائج للبحث" : "ليس لديك مهام معينة حالياً بناءً على عامل التصفية المحدد."}
                                />
                            </Box>
                        ) : (
                            isMobile ? (
                                <Stack spacing={2} p={2}>
                                    <AnimatePresence mode='popLayout'>
                                        {filteredRequests.map((req) => (
                                            <Card 
                                                key={req.id}
                                                component={motion.div}
                                                layout
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                onClick={() => navigate(`/requests/${req.id}`)}
                                                sx={{ 
                                                    borderRadius: '16px', 
                                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <CardContent sx={{ p: 2 }}>
                                                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                                                        <Box>
                                                            <Typography variant="subtitle1" fontWeight="800" gutterBottom>
                                                                {req.title}
                                                            </Typography>
                                                            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                                                                <Typography variant="caption" sx={{ bgcolor: 'primary.light', color: 'primary.dark', px: 1, py: 0.5, borderRadius: 1, fontWeight: 'bold' }}>
                                                                    #{req.requestNumber}
                                                                </Typography>
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {formatDate(req.createdAt)}
                                                                </Typography>
                                                            </Box>
                                                        </Box>
                                                        <Chip 
                                                            label={getStatusLabel(req.status)} 
                                                            color={getStatusColor(req.status)} 
                                                            size="small" 
                                                            sx={{ fontWeight: 'bold', borderRadius: '8px', height: 24 }}
                                                        />
                                                    </Box>

                                                    <Box mb={2}>
                                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                                            {req.location} {req.floor ? `• طابق ${req.floor}` : ''}
                                                        </Typography>
                                                        {req.requester && (
                                                            <Typography variant="caption" color="text.secondary">
                                                                مقدم الطلب: {req.requester.fullName}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                    
                                                    <Box display="flex" gap={1} mb={2}>
                                                         <Chip 
                                                            label={req.priority === 'URGENT' ? 'طاريء' : req.priority === 'HIGH' ? 'مرتفع' : req.priority === 'MEDIUM' ? 'متوسط' : 'عادي'} 
                                                            size="small"
                                                            variant="outlined"
                                                            color={req.priority === 'URGENT' ? 'error' : req.priority === 'HIGH' ? 'warning' : 'default'}
                                                            sx={{ borderRadius: '6px' }}
                                                        />
                                                        {req.title.includes('[صيانة وقائية]') && (
                                                            <Chip label="وقائية" size="small" color="info" variant="outlined" sx={{ borderRadius: '6px' }} />
                                                        )}
                                                    </Box>

                                                    <Divider sx={{ my: 1.5 }} />

                                                    <Box display="flex" gap={1} justifyContent="flex-end" alignItems="center">
                                                        {req.status === 'NEW' && (
                                                            <Button 
                                                                variant="contained" 
                                                                size="small" 
                                                                onClick={(e) => { e.stopPropagation(); handleAcceptRequest(req.id); }}
                                                                disabled={actionLoading}
                                                                sx={{ borderRadius: '8px' }}
                                                            >
                                                                قبول
                                                            </Button>
                                                        )}
                                                        {req.status === 'APPROVED' && (
                                                            <Button 
                                                                variant="contained" 
                                                                size="small" 
                                                                color="warning"
                                                                onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'IN_PROGRESS'); }}
                                                                disabled={actionLoading}
                                                                sx={{ borderRadius: '8px' }}
                                                            >
                                                                بدء العمل
                                                            </Button>
                                                        )}
                                                        {req.status === 'IN_PROGRESS' && (
                                                            <>
                                                                <IconButton 
                                                                    color="success"
                                                                    size="small"
                                                                    onClick={(e) => { e.stopPropagation(); handleQuickAction(req.id, 'COMPLETED'); }}
                                                                    disabled={actionLoading}
                                                                    sx={{ 
                                                                        bgcolor: 'success.light', 
                                                                        color: 'success.dark',
                                                                        width: 40,
                                                                        height: 40,
                                                                        minWidth: 40,
                                                                        borderRadius: '50%'
                                                                    }}
                                                                >
                                                                    <CheckCircle />
                                                                </IconButton>
                                                                <IconButton 
                                                                    color="secondary"
                                                                    size="small"
                                                                    onClick={(e) => { e.stopPropagation(); handleOpenAddPart(req); }}
                                                                    sx={{ 
                                                                        bgcolor: 'secondary.light', 
                                                                        color: 'secondary.dark',
                                                                        width: 40,
                                                                        height: 40,
                                                                        minWidth: 40,
                                                                        borderRadius: '50%'
                                                                    }}
                                                                >
                                                                    <Inventory />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                        <Button 
                                                            variant="outlined" 
                                                            size="small" 
                                                            onClick={(e) => { e.stopPropagation(); handleOpenUpdate(req); }}
                                                            sx={{ borderRadius: '8px', height: 40 }}
                                                        >
                                                            تحديث
                                                        </Button>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </AnimatePresence>
                                </Stack>
                            ) : (
                                <TableContainer sx={{ maxHeight: 600 }}>
                                    <Table stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>رقم الطلب</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>مقدم الطلب</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>العنوان والموقع</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الأولوية</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الحالة</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default', width: 220 }}>الإجراء السريع</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            <AnimatePresence mode='popLayout'>
                                                {filteredRequests.map((req) => (
                                                    <TableRow 
                                                        component={motion.tr}
                                                        layout
                                                        initial={{ opacity: 0, y: 20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, x: -20 }}
                                                        transition={{ duration: 0.2 }}
                                                        key={req.id} 
                                                        hover 
                                                        onClick={() => navigate(`/requests/${req.id}`)}
                                                        sx={{ 
                                                            cursor: 'pointer',
                                                            transition: '0.2s',
                                                            '&:hover': { bgcolor: 'action.hover' }
                                                        }}
                                                    >
                                                        <TableCell>
                                                            <Typography variant="body2" fontWeight="700" sx={{ bgcolor: 'primary.light', color: 'primary.dark', width: 'fit-content', px: 1, py: 0.5, borderRadius: 1 }}>
                                                                #{req.requestNumber}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                                                {formatDate(req.createdAt)}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Typography variant="body2" fontWeight="600">
                                                                {req.requester?.fullName || 'غير معروف'}
                                                            </Typography>
                                                            {req.requester?.department && (
                                                                <Typography variant="caption" color="text.secondary" display="block">
                                                                    {req.requester.department}
                                                                </Typography>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Typography variant="body2" fontWeight="700" component="div">
                                                                {req.title}
                                                                {req.title.includes('[صيانة وقائية]') && (
                                                                    <Chip 
                                                                        label="وقائية" 
                                                                        size="small" 
                                                                        color="info" 
                                                                        variant="outlined" 
                                                                        sx={{ ml: 1, height: 20, fontSize: '0.65rem' }} 
                                                                    />
                                                                )}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {req.location} {req.floor ? `| طابق ${req.floor}` : ''}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Chip 
                                                                label={req.priority === 'URGENT' ? 'طاريء' : req.priority === 'HIGH' ? 'مرتفع' : req.priority === 'MEDIUM' ? 'متوسط' : 'عادي'} 
                                                                size="small"
                                                                color={req.priority === 'URGENT' ? 'error' : req.priority === 'HIGH' ? 'warning' : 'default'}
                                                                sx={{ fontWeight: 'bold', borderRadius: '8px' }}
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Chip 
                                                                label={getStatusLabel(req.status)} 
                                                                color={getStatusColor(req.status)} 
                                                                size="small" 
                                                                sx={{ fontWeight: 'bold', borderRadius: '8px' }}
                                                            />
                                                        </TableCell>
                                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                                            <Stack direction="row" spacing={1}>
                                                                {req.status === 'NEW' && (
                                                                    <Button 
                                                                        variant="contained" 
                                                                        size="small" 
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleAcceptRequest(req.id);
                                                                        }}
                                                                        disabled={actionLoading}
                                                                        sx={{ borderRadius: '8px', fontWeight: 'bold', minWidth: 80, boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
                                                                    >
                                                                        قبول
                                                                    </Button>
                                                                )}
                                                                {req.status === 'APPROVED' && (
                                                                    <Button 
                                                                        variant="contained" 
                                                                        size="small" 
                                                                        color="warning"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleQuickAction(req.id, 'IN_PROGRESS');
                                                                        }}
                                                                        disabled={actionLoading}
                                                                        sx={{ borderRadius: '8px', fontWeight: 'bold', minWidth: 80, boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)' }}
                                                                    >
                                                                        بدء
                                                                    </Button>
                                                                )}
                                                                {req.status === 'IN_PROGRESS' && (
                                                                    <>
                                                                        <Tooltip title="إتمام المهمة">
                                                                            <Box component="span">
                                                                                <IconButton 
                                                                                    color="success"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handleQuickAction(req.id, 'COMPLETED');
                                                                                    }}
                                                                                    disabled={actionLoading}
                                                                                    sx={{ width: 42, height: 42, borderRadius: '12px', bgcolor: 'success.light', color: 'success.dark', '&:hover': { bgcolor: 'success.main', color: 'white' } }}
                                                                                >
                                                                                    <CheckCircle fontSize="small" />
                                                                                </IconButton>
                                                                            </Box>
                                                                        </Tooltip>
                                                                        <Tooltip title="طلب قطع غيار">
                                                                            <Box component="span">
                                                                                <IconButton 
                                                                                    color="secondary"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handleOpenAddPart(req);
                                                                                    }}
                                                                                    sx={{ width: 42, height: 42, borderRadius: '12px', bgcolor: 'secondary.light', color: 'secondary.dark', '&:hover': { bgcolor: 'secondary.main', color: 'white' } }}
                                                                                >
                                                                                    <Inventory fontSize="small" />
                                                                                </IconButton>
                                                                            </Box>
                                                                        </Tooltip>
                                                                    </>
                                                                )}
                                                                <Button 
                                                                    variant="outlined" 
                                                                    size="small" 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleOpenUpdate(req);
                                                                    }}
                                                                    sx={{ borderRadius: '8px', minWidth: 60 }}
                                                                >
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
                            )
                        )}
                    </Paper>
            </PageTransition>


            {/* Status Update Modal */}
            <Dialog 
                open={updateDialogOpen} 
                onClose={() => setUpdateDialogOpen(false)} 
                fullWidth 
                maxWidth="sm"
                PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
            >
                <DialogTitle sx={{ fontWeight: '800', pt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Build color="primary" />
                        </Box>
                        تحديث الطلب #{selectedRequest?.requestNumber}
                    </Box>
                    <IconButton onClick={() => setUpdateDialogOpen(false)} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box mt={2} display="flex" flexDirection="column" gap={3}>
                        <TextField
                            select
                            fullWidth
                            label="الحالة الحالية"
                            value={statusUpdate.status}
                            onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        >
                            <MenuItem value="APPROVED">معتمد</MenuItem>
                            <MenuItem value="IN_PROGRESS">قيد التنفيذ</MenuItem>
                            <MenuItem value="ON_HOLD">معلق</MenuItem>
                            <MenuItem value="COMPLETED">مكتمل</MenuItem>
                        </TextField>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="ملاحظات العمل / وصف الإصلاح"
                            value={statusUpdate.notes}
                            onChange={(e) => setStatusUpdate({ ...statusUpdate, notes: e.target.value })}
                            placeholder="صف ما تم إنجازه..."
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setUpdateDialogOpen(false)} color="inherit" sx={{ borderRadius: '12px', fontWeight: 'bold' }}>إلغاء</Button>
                    <Button 
                        variant="contained" 
                        onClick={handleUpdateStatus} 
                        disabled={actionLoading}
                        sx={{ px: 4, borderRadius: '12px', bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' },  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
                    >
                        {actionLoading ? <CircularProgress size={24} color="inherit" /> : 'حفظ التحديث'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Add Spare Part Dialog */}
            <Dialog open={openPartDialog} onClose={() => setOpenPartDialog(false)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                     <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'warning.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Inventory color="warning" />
                    </Box>
                    إضافة قطع غيار
                </DialogTitle>
                <DialogContent>
                    <Box mt={2} display="flex" flexDirection="column" gap={2}>
                        <TextField
                            select
                            fullWidth
                            label="اختر القطعة"
                            value={selectedPart}
                            onChange={(e) => setSelectedPart(e.target.value)}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        >
                            {availableParts.map((part) => (
                                <MenuItem key={part.id} value={part.id}>
                                    {part.name} ({part.stock} {part.unit})
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            fullWidth
                            type="number"
                            label="الكمية"
                            value={partQuantity}
                            onChange={(e) => setPartQuantity(Number(e.target.value))}
                            inputProps={{ min: 1 }}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenPartDialog(false)} sx={{ borderRadius: '12px', fontWeight: 'bold' }}>إلغاء</Button>
                    <Button 
                        variant="contained" 
                        onClick={handleAddPartUsage}
                        disabled={submittingPart || !selectedPart || partQuantity < 1}
                        sx={{ borderRadius: '12px', px: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    >
                        {submittingPart ? <CircularProgress size={20} /> : 'إضافة'}
                    </Button>
                </DialogActions>
            </Dialog>
        </PageContainer>
    );
};

export default TechnicianDashboard;
