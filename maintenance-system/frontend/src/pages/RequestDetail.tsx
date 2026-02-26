import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Button,
    Divider,
    Stack,
    CircularProgress,
    Alert,
    Avatar,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Tooltip,
} from '@mui/material';
import {
    ArrowForward,
    Schedule,
    LocationOn,
    Category,
    PriorityHigh,
    Comment as CommentIcon,
    Build,
    Add,
    Print,
    Phone,
    AssignmentTurnedIn,
    PersonSearch,
} from '@mui/icons-material';

import { requestService, type Request } from '../services/requestService';
import { sparePartService } from '../services/sparePartService';
import { useAuthStore } from '../store/authStore';
import { socketService } from '../services/socketService';
import { useReactToPrint } from 'react-to-print';
import { PrintableRequest } from '../components/print/PrintableRequest';
import Timeline from '../components/common/Timeline';
import ImageGallery from '../components/common/ImageGallery';
import { getStatusLabel, getCategoryLabel, getPriorityLabel } from '../utils/translationUtils';
import { formatDateTime, formatDate, formatNumber, formatCurrency } from '../utils/formatUtils';
import EmptyState from '../components/common/EmptyState';
import PageContainer from '../components/layout/PageContainer';
import PageTransition from '../components/common/PageTransition';

// ── Status config ────────────────────────────────────────────
const statusConfig: Record<string, { color: string; bg: string; border: string }> = {
    NEW:         { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
    ASSIGNED:    { color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
    IN_PROGRESS: { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
    COMPLETED:   { color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0' },
    CANCELLED:   { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
    REJECTED:    { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
};

const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
    URGENT: { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
    HIGH:   { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
    MEDIUM: { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
    LOW:    { color: '#94A3B8', bg: '#F8FAFC', border: '#E2E8F0' },
};

const RequestDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [request, setRequest] = useState<Request | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openPartDialog, setOpenPartDialog] = useState(false);
    const [availableParts, setAvailableParts] = useState<Array<{ id: string; name: string; stock: number; unit: string }>>([]);
    const [selectedPart, setSelectedPart] = useState('');
    const [partQuantity, setPartQuantity] = useState(1);
    const [submittingPart, setSubmittingPart] = useState(false);
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `Request-${id}`,
    });

    useEffect(() => {
        const fetchDetails = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const data = await requestService.getRequestById(id);
                setRequest(data.data as Request);
            } catch (err: unknown) {
                console.error(err);
                const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'خطأ في تحميل تفاصيل الطلب';
                setError(message);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();

        if (id) {
            socketService.onRequestStatusUpdated((updatedReq: Request) => {
                if (updatedReq.id === id) {
                    setRequest((prev: Request | null) => prev ? ({ ...prev, ...updatedReq }) : updatedReq);
                }
            });
        }
    }, [id]);

    const fetchAvailableParts = async () => {
        try {
            const res = await sparePartService.getAllSpareParts();
            setAvailableParts(res.data || []);
        } catch (err) {
            console.error('Error fetching parts:', err);
        }
    };

    const handleAddPartUsage = async () => {
        if (!selectedPart || partQuantity <= 0) return;
        try {
            setSubmittingPart(true);
            await sparePartService.addPartUsage({ requestId: id!, partId: selectedPart, quantity: partQuantity });
            const data = await requestService.getRequestById(id!);
            setRequest(data.data as Request);
            setOpenPartDialog(false);
            setPartQuantity(1);
            setSelectedPart('');
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل في إضافة قطعة الغيار';
            setError(msg);
        } finally {
            setSubmittingPart(false);
        }
    };

    useEffect(() => {
        if (openPartDialog) fetchAvailableParts();
    }, [openPartDialog]);

    const getTimelineEvents = () => {
        if (!request) return [];
        const events: Array<{ title: string; date: string; description?: string; status: 'completed' | 'current' | 'pending'; user?: string }> = [
            { title: 'إنشاء الطلب', date: request.createdAt, description: `تم إنشاء الطلب بواسطة ${request.requester?.fullName}`, status: 'completed', user: request.requester?.department || undefined }
        ];
        if (request.assignedTechnician) {
            events.push({ title: 'تم تعيين فني', date: request.updatedAt, description: `تم إسناد المهمة للفني ${request.assignedTechnician.fullName}`, status: (request.status === 'NEW' ? 'current' : 'completed') as 'current' | 'completed', user: 'System' });
        }
        if (request.startedAt) {
            events.push({ title: 'بدء العمل', date: request.startedAt, description: 'بدأ الفني العمل على الإصلاح', status: (request.status === 'IN_PROGRESS' ? 'current' : 'completed') as 'current' | 'completed', user: request.assignedTechnician?.fullName });
        }
        if (request.completedAt) {
            events.push({ title: 'اكتمل الطلب', date: request.completedAt, description: 'تم الانتهاء من أعمال الصيانة', status: 'completed' as const, user: request.assignedTechnician?.fullName });
        }
        return events;
    };

    // ── Loading state ────────────────────────────────────────
    if (loading) {
        return (
            <PageContainer maxWidth="md">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress size={40} thickness={3} sx={{ color: '#3B82F6' }} />
                </Box>
            </PageContainer>
        );
    }

    if (error || !request) {
        return (
            <PageContainer maxWidth="md">
                <Alert severity="error" sx={{ borderRadius: '12px' }}>{error || 'الطلب غير موجود'}</Alert>
                <Button onClick={() => navigate('/')} startIcon={<ArrowForward />} sx={{ mt: 2, borderRadius: '12px' }}>العودة للرئيسية</Button>
            </PageContainer>
        );
    }

    const sCfg = statusConfig[request.status] || statusConfig.NEW;
    const pCfg = priorityConfig[request.priority] || priorityConfig.MEDIUM;

    return (
        <PageContainer maxWidth="xl">
            <PageTransition>

                {/* ═══════════════════════════════════════════════
                    HEADER
                ═══════════════════════════════════════════════ */}
                <Box mb={4} sx={{
                    background: 'linear-gradient(135deg, #042b50 0%, #0A5491 50%, #1a80d4 100%)',
                    borderRadius: '20px',
                    p: { xs: 3, sm: 4 },
                    boxShadow: '0 10px 36px rgba(15,111,191,0.28)',
                    position: 'relative', overflow: 'hidden',
                }}>
                    {[
                        { top: -50, right: -50, size: 220, opacity: 0.07 },
                        { bottom: -70, left: 60, size: 300, opacity: 0.05 },
                        { top: '30%', right: '25%', size: 160, opacity: 0.04 },
                    ].map((c, i) => (
                        <Box key={i} sx={{
                            position: 'absolute', ...c,
                            width: c.size, height: c.size, borderRadius: '50%',
                            bgcolor: `rgba(255,255,255,${c.opacity})`, pointerEvents: 'none',
                        }} />
                    ))}
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '50px 50px' }} />

                    <Box display="flex" alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between"
                        flexDirection={{ xs: 'column', sm: 'row' }} gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
                        <Box display="flex" alignItems="center" gap={2.5}>
                            {/* Back button */}
                            <Tooltip title="رجوع">
                                <IconButton onClick={() => navigate(-1)} sx={{
                                    bgcolor: 'rgba(255,255,255,0.15)',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255,255,255,0.25)',
                                    color: 'white',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' },
                                    flexShrink: 0,
                                }}>
                                    <ArrowForward />
                                </IconButton>
                            </Tooltip>
                            <Box>
                                <Box display="flex" alignItems="center" gap={1.5} mb={0.5} flexWrap="wrap">
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: { xs: '1.25rem', sm: '1.65rem' }, color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                                        تفاصيل الطلب #{request.requestNumber}
                                    </Typography>
                                    {/* Status badge */}
                                    <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1.5, py: 0.4, bgcolor: sCfg.bg, border: `1px solid ${sCfg.border}`, borderRadius: '20px' }}>
                                        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: sCfg.color }} />
                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.76rem', color: sCfg.color }}>
                                            {getStatusLabel(request.status)}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)' }}>
                                    تتبع حالة الطلب والتحديثات والمستندات المرتبطة
                                </Typography>
                            </Box>
                        </Box>

                        {user?.role === 'ADMIN' && (
                            <Button
                                variant="outlined"
                                startIcon={<Print />}
                                onClick={handlePrint}
                                sx={{
                                    bgcolor: 'rgba(255,255,255,0.15)',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    color: 'white',
                                    fontFamily: "'Cairo',sans-serif",
                                    fontWeight: 700,
                                    borderRadius: '12px',
                                    px: 3, py: 1.1,
                                    whiteSpace: 'nowrap',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.25)', border: '1px solid rgba(255,255,255,0.4)' },
                                }}
                            >
                                طباعة التقرير
                            </Button>
                        )}
                    </Box>
                </Box>

                {/* Hidden Printable Component */}
                <div style={{ display: 'none' }}>
                    <PrintableRequest ref={componentRef} request={request} />
                </div>

                <Grid container spacing={3.5}>
                    {/* ═══════════════ LEFT COLUMN ═══════════════ */}
                    <Grid size={{ xs: 12, md: 8 }}>

                        {/* Main details card */}
                        <Paper elevation={0} sx={{
                            borderRadius: '20px', mb: 3,
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            borderTop: `3px solid ${sCfg.color}`,
                            '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
                            transition: 'box-shadow 0.2s ease',
                        }}>
                            {/* Card header */}
                            <Box sx={{ px: 3.5, py: 2.5, borderBottom: '1px solid #F1F5F9', bgcolor: '#FAFBFC' }}>
                                <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2}>
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.05rem', color: '#0F172A' }}>
                                        {request.title}
                                    </Typography>
                                    {/* Priority badge */}
                                    <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1.25, py: 0.4, bgcolor: pCfg.bg, border: `1px solid ${pCfg.border}`, borderRadius: '8px', flexShrink: 0 }}>
                                        <PriorityHigh sx={{ fontSize: 13, color: pCfg.color }} />
                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.76rem', color: pCfg.color }}>
                                            {getPriorityLabel(request.priority)}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>

                            {/* Description */}
                            <Box sx={{ px: 3.5, py: 3 }}>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.95rem', color: '#475569', lineHeight: 1.9 }}>
                                    {request.description}
                                </Typography>
                            </Box>

                            <Divider sx={{ borderColor: '#F1F5F9' }} />

                            {/* Meta info grid */}
                            <Box sx={{ px: 3.5, py: 3 }}>
                                <Grid container spacing={2.5}>
                                    {[
                                        { icon: <LocationOn />, label: 'الموقع', value: `${request.location}${request.department ? ` | قسم ${request.department}` : ''}`, color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
                                        { icon: <Category />,   label: 'التصنيف',  value: getCategoryLabel(request.category),   color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
                                        { icon: <Schedule />,  label: 'تاريخ الطلب', value: formatDate(request.createdAt),       color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
                                        ...(request.completedAt ? [{ icon: <AssignmentTurnedIn />, label: 'تاريخ الإغلاق', value: formatDate(request.completedAt), color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0' }] : []),
                                    ].map((item, i) => (
                                        <Grid key={i} size={{ xs: 12, sm: 6 }}>
                                            <Box display="flex" alignItems="center" gap={1.75} sx={{ p: 2, borderRadius: '12px', bgcolor: item.bg, border: `1px solid ${item.border}` }}>
                                                <Box sx={{ width: 38, height: 38, borderRadius: '10px', flexShrink: 0, bgcolor: `${item.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 18, color: item.color } }}>
                                                    {item.icon}
                                                </Box>
                                                <Box>
                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: item.color, fontWeight: 600, mb: 0.1 }}>
                                                        {item.label}
                                                    </Typography>
                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                                                        {item.value}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        </Paper>

                        {/* Image Gallery */}
                        {request.images && Array.isArray(request.images) && request.images.length > 0 && (
                            <Box mb={3}>
                                <ImageGallery title="المرفقات" images={request.images} />
                            </Box>
                        )}

                        {/* Timeline */}
                        <Paper elevation={0} sx={{
                            borderRadius: '20px', mb: 3,
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            borderTop: '3px solid #10B981',
                        }}>
                            <Box sx={{ px: 3.5, py: 2.5, borderBottom: '1px solid #F1F5F9', bgcolor: '#FAFBFC', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ width: 38, height: 38, borderRadius: '10px', bgcolor: '#F0FDF4', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 18, color: '#10B981' } }}>
                                    <AssignmentTurnedIn />
                                </Box>
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                                    مخطط سير العمل
                                </Typography>
                            </Box>
                            <Box sx={{ px: 3.5, py: 3 }}>
                                <Timeline events={getTimelineEvents()} />
                            </Box>
                        </Paper>
                    </Grid>

                    {/* ═══════════════ RIGHT COLUMN ═══════════════ */}
                    <Grid size={{ xs: 12, md: 4 }}>

                        {/* People card */}
                        <Paper elevation={0} sx={{
                            borderRadius: '20px', mb: 3,
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            borderTop: '3px solid #3B82F6',
                        }}>
                            {/* Requester */}
                            <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid #F1F5F9', bgcolor: '#FAFBFC' }}>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', fontWeight: 600, mb: 1.5 }}>
                                    مقدم الطلب
                                </Typography>
                                {(user?.role === 'ADMIN' || user?.role === 'TECHNICIAN') ? (
                                    <Stack direction="row" spacing={1.75} alignItems="center">
                                        <Avatar sx={{ width: 42, height: 42, bgcolor: '#3B82F6', fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1rem' }}>
                                            {(request.requesterName || request.requester?.fullName)?.[0]}
                                        </Avatar>
                                        <Box flex={1} minWidth={0}>
                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                                {request.requesterName || request.requester?.fullName}
                                            </Typography>
                                            {request.requester?.department && (
                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8' }}>
                                                    {request.requester.department}
                                                </Typography>
                                            )}
                                            {request.contactPhone && (
                                                <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                                                    <Phone sx={{ fontSize: 13, color: '#94A3B8' }} />
                                                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#64748B', direction: 'ltr' }}>
                                                        {request.contactPhone}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    </Stack>
                                ) : (
                                    <Box sx={{ py: 1.5, px: 2, bgcolor: '#F8FAFC', borderRadius: '10px', border: '1px dashed #E2E8F0', textAlign: 'center' }}>
                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: '#94A3B8' }}>
                                            المعلومات سرية للمسؤولين فقط
                                        </Typography>
                                    </Box>
                                )}
                            </Box>

                            {/* Assigned Technician */}
                            <Box sx={{ px: 3, py: 2.5 }}>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', fontWeight: 600, mb: 1.5 }}>
                                    الفني المسؤول
                                </Typography>
                                {request.assignedTechnician ? (
                                    <Stack direction="row" spacing={1.75} alignItems="center">
                                        <Avatar sx={{ width: 42, height: 42, bgcolor: '#F59E0B', fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1rem' }}>
                                            {request.assignedTechnician.fullName[0]}
                                        </Avatar>
                                        <Box>
                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                                {request.assignedTechnician.fullName}
                                            </Typography>
                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8' }}>
                                                فني الدعم الفني
                                            </Typography>
                                        </Box>
                                    </Stack>
                                ) : (
                                    <Box sx={{ py: 2, textAlign: 'center', border: '1px dashed #E2E8F0', borderRadius: '12px', bgcolor: '#F8FAFC' }}>
                                        <PersonSearch sx={{ fontSize: 28, color: '#CBD5E1', mb: 0.5 }} />
                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: '#94A3B8' }}>
                                            لم يتم تعيين فني بعد
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Paper>

                        {/* Comments */}
                        <Paper elevation={0} sx={{
                            borderRadius: '20px', mb: 3,
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            borderTop: '3px solid #8B5CF6',
                        }}>
                            <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid #F1F5F9', bgcolor: '#FAFBFC', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: '#F5F3FF', border: '1px solid #DDD6FE', display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 17, color: '#8B5CF6' } }}>
                                    <CommentIcon />
                                </Box>
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                    التعليقات والتحديثات
                                </Typography>
                            </Box>
                            <Box sx={{ p: 3 }}>
                                {!request.comments || request.comments.length === 0 ? (
                                    <EmptyState
                                        icon={<CommentIcon sx={{ fontSize: 36, color: 'inherit' }} />}
                                        title="لا توجد تعليقات"
                                        description="لم يتم إضافة أي تعليقات على هذا الطلب"
                                    />
                                ) : (
                                    <Stack spacing={2}>
                                        {request.comments.map((c) => (
                                            <Box key={c.id} sx={{
                                                p: 2.25, borderRadius: '12px',
                                                bgcolor: '#FAFBFC', border: '1px solid #F1F5F9',
                                                '&:hover': { bgcolor: '#F5F3FF', borderColor: '#DDD6FE' },
                                                transition: 'all 0.15s ease',
                                            }}>
                                                <Box display="flex" justifyContent="space-between" mb={0.75}>
                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.82rem', color: '#0F172A' }}>
                                                        {c.user?.fullName}
                                                    </Typography>
                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#94A3B8' }}>
                                                        {formatDateTime(c.createdAt)}
                                                    </Typography>
                                                </Box>
                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#475569', lineHeight: 1.7 }}>
                                                    {c.comment}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Stack>
                                )}
                            </Box>
                        </Paper>

                        {/* Spare Parts */}
                        {(user?.role === 'ADMIN' || user?.role === 'TECHNICIAN') && (
                            <Paper elevation={0} sx={{
                                borderRadius: '20px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                                overflow: 'hidden',
                                borderTop: '3px solid #F59E0B',
                            }}>
                                <Box sx={{
                                    px: 3, py: 2.5, borderBottom: '1px solid #F1F5F9', bgcolor: '#FAFBFC',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                }}>
                                    <Box display="flex" alignItems="center" gap={1.5}>
                                        <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: '#FFFBEB', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 17, color: '#F59E0B' } }}>
                                            <Build />
                                        </Box>
                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                            قطع الغيار المستخدمة
                                        </Typography>
                                    </Box>
                                    <Button
                                        size="small"
                                        startIcon={<Add />}
                                        onClick={() => setOpenPartDialog(true)}
                                        sx={{
                                            borderRadius: '8px', px: 1.5,
                                            fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.78rem',
                                            bgcolor: '#FFFBEB', color: '#F59E0B', border: '1px solid #FDE68A',
                                            '&:hover': { bgcolor: '#F59E0B', color: 'white', borderColor: 'transparent' },
                                        }}
                                    >
                                        إضافة
                                    </Button>
                                </Box>

                                <Box sx={{ p: 3 }}>
                                    {!request.spareParts || request.spareParts.length === 0 ? (
                                        <Box sx={{ py: 3, textAlign: 'center', border: '1px dashed #E2E8F0', borderRadius: '12px', bgcolor: '#FAFBFC' }}>
                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.82rem', color: '#94A3B8' }}>
                                                لم يتم تسجيل أي قطع غيار
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Stack spacing={1.5}>
                                            {request.spareParts.map((usage) => (
                                                <Box key={usage.id} sx={{
                                                    p: 2, borderRadius: '12px',
                                                    bgcolor: '#FFFBEB', border: '1px solid #FDE68A',
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                }}>
                                                    <Box>
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#0F172A' }}>
                                                            {usage.part?.name}
                                                        </Typography>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: '#92400E' }}>
                                                            {formatNumber(usage.quantity)} {usage.part?.unit} × {formatCurrency(usage.part?.cost || 0)}
                                                        </Typography>
                                                    </Box>
                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.92rem', color: '#D97706' }}>
                                                        {formatCurrency(usage.quantity * (usage.part?.cost || 0))}
                                                    </Typography>
                                                </Box>
                                            ))}

                                            {/* Total */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1.5, px: 0.5 }}>
                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#475569' }}>
                                                    إجمالي التكلفة:
                                                </Typography>
                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: '1.05rem', color: '#D97706' }}>
                                                    {formatCurrency(request.spareParts.reduce((acc: number, curr) => acc + (curr.quantity * (curr.part?.cost || 0)), 0))}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    )}
                                </Box>
                            </Paper>
                        )}
                    </Grid>
                </Grid>

                {/* ═══════════════════════════════════════════════
                    DIALOG — إضافة قطعة غيار
                ═══════════════════════════════════════════════ */}
                <Dialog
                    open={openPartDialog}
                    onClose={() => setOpenPartDialog(false)}
                    fullWidth
                    maxWidth="xs"
                    PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
                >
                    <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 40, height: 40, borderRadius: '12px', background: 'linear-gradient(135deg, #F59E0B, #D97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(245,158,11,0.3)', flexShrink: 0 }}>
                            <Build sx={{ color: 'white', fontSize: 20 }} />
                        </Box>
                        <Box>
                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1rem', color: '#0F172A' }}>
                                إضافة قطعة غيار
                            </Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8' }}>
                                اختر القطعة وحدد الكمية المستخدمة
                            </Typography>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Box mt={1.5} display="flex" flexDirection="column" gap={2.5}>
                            <TextField
                                select fullWidth
                                label="اختر القطعة"
                                value={selectedPart}
                                onChange={(e) => setSelectedPart(e.target.value)}
                                SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: '12px' } } } }}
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
                    <DialogActions sx={{ p: 3, gap: 1 }}>
                        <Button onClick={() => setOpenPartDialog(false)} sx={{ borderRadius: '12px', px: 3, fontWeight: 700, fontFamily: "'Cairo',sans-serif", color: '#64748B' }} color="inherit">
                            إلغاء
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleAddPartUsage}
                            disabled={submittingPart || !selectedPart || partQuantity < 1}
                            sx={{
                                borderRadius: '12px', px: 3.5, py: 1,
                                fontWeight: 700, fontFamily: "'Cairo',sans-serif",
                                background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                                boxShadow: '0 4px 14px rgba(245,158,11,0.35)',
                                '&:hover': { boxShadow: '0 6px 20px rgba(245,158,11,0.45)' },
                            }}
                        >
                            {submittingPart ? <CircularProgress size={20} color="inherit" /> : 'إضافة القطعة'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </PageTransition>
        </PageContainer>
    );
};

export default RequestDetail;
