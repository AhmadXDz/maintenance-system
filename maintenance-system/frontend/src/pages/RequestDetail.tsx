import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Chip,
    Button,
    Divider,
    Stack,
    CircularProgress,
    Alert,
    Avatar,
    IconButton,
    Card,
    CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    useMediaQuery,
    useTheme,
    Slide
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import React from 'react';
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
    Close
} from '@mui/icons-material';

import { requestService, type Request } from '../services/requestService';
import { sparePartService } from '../services/sparePartService';
import { useAuthStore } from '../store/authStore';
import { socketService } from '../services/socketService';
import { useReactToPrint } from 'react-to-print';
import { PrintableRequest } from '../components/print/PrintableRequest';
import Timeline from '../components/common/Timeline';
import ImageGallery from '../components/common/ImageGallery';
import { getStatusLabel, getCategoryLabel, getStatusColor, getPriorityLabel } from '../utils/translationUtils';
import { formatDateTime, formatDate, formatNumber, formatCurrency } from '../utils/formatUtils';
import EmptyState from '../components/common/EmptyState';
import PageContainer from '../components/layout/PageContainer';
import PageTransition from '../components/common/PageTransition';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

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
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));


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

    // Translation functions moved to utils/translationUtils.ts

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
            await sparePartService.addPartUsage({
                requestId: id!,
                partId: selectedPart,
                quantity: partQuantity
            });
            // Reload request details after adding part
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

    // Load available parts when dialog opens
    useEffect(() => {
        if (openPartDialog) {
            fetchAvailableParts();
        }
    }, [openPartDialog]);

    const getTimelineEvents = () => {
        if (!request) return [];
        const events: Array<{
            title: string;
            date: string;
            description?: string;
            status: 'completed' | 'current' | 'pending';
            user?: string;
        }> = [
            {
                title: 'إنشاء الطلب',
                date: request.createdAt,
                description: `تم إنشاء الطلب بواسطة ${request.requester?.fullName}`,
                status: 'completed',
                user: request.requester?.department || undefined
            }
        ];

        if (request.assignedTechnician) {
            events.push({
                title: 'تم تعيين فني',
                date: request.updatedAt,
                description: `تم إسناد المهمة للفني ${request.assignedTechnician.fullName}`,
                status: (request.status === 'NEW' ? 'current' : 'completed') as 'current' | 'completed',
                user: 'System'
            });
        }

        if (request.startedAt) {
            events.push({
                title: 'بدء العمل',
                date: request.startedAt,
                description: 'بدأ الفني العمل على الإصلاح',
                status: (request.status === 'IN_PROGRESS' ? 'current' : 'completed') as 'current' | 'completed',
                user: request.assignedTechnician?.fullName
            });
        }

        if (request.completedAt) {
            events.push({
                title: 'اكتمل الطلب',
                date: request.completedAt,
                description: 'تم الانتهاء من أعمال الصيانة',
                status: 'completed' as const,
                user: request.assignedTechnician?.fullName
            });
        }

        return events;
    };

    if (loading) {
        return (
            <PageContainer maxWidth="md">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress />
                </Box>
            </PageContainer>
        );
    }

    if (error || !request) {
        return (
            <PageContainer maxWidth="md">
                <Alert severity="error" sx={{ borderRadius: '12px' }}>{error || 'الطلب غير موجود'}</Alert>
                <Button onClick={() => navigate('/')} startIcon={<ArrowForward />} sx={{ mt: 2 }}>العودة للرئيسية</Button>
            </PageContainer>
        );
    }

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                <Box mb={4} display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                    <Box display="flex" alignItems="center" gap={2}>
                    <IconButton
                        onClick={() => navigate(-1)}
                        sx={{
                            bgcolor: 'white',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            '&:hover': { bgcolor: 'grey.50' }
                        }}
                    >
                        <ArrowForward />
                    </IconButton>
                    <Box>
                        <Typography variant={isMobile ? "h6" : "h4"} fontWeight="800" color="primary.main">تفاصيل الطلب #{request.requestNumber}</Typography>
                        <Typography variant="body2" color="text.secondary">تتبع حالة الطلب والتحديثات والمستندات المرتبطة</Typography>
                    </Box>
                </Box>
                    {user?.role === 'ADMIN' && (
                        <Button
                            variant="outlined"
                            startIcon={<Print />}
                            onClick={handlePrint}
                            sx={{ borderRadius: '12px', px: 3, bgcolor: 'white' }}
                        >
                            طباعة التقرير
                        </Button>
                    )}
                </Box>

                {/* Hidden Printable Component */}
                <div style={{ display: 'none' }}>
                    <PrintableRequest ref={componentRef} request={request} />
                </div>

                <Grid container spacing={4}>
                    {/* Left Column: Details */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper sx={{ p: 4, borderRadius: '24px', mb: 4, border: '1px solid #eee', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                            <Box display="flex" justifyContent="space-between" alignItems="start" mb={3}>
                                <Typography variant="h5" fontWeight="800">{request.title}</Typography>
                                <Chip 
                                    label={getStatusLabel(request.status)} 
                                    color={getStatusColor(request.status)} 
                                    sx={{ fontWeight: 'bold' }} 
                                
                                />
                            </Box>
                            
                            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4, lineHeight: 1.8 }}>
                                {request.description}
                            </Typography>

                            <Divider sx={{ my: 3 }} />

                            <Grid container spacing={3}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'primary.main', borderRadius: '50%', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <LocationOn fontSize="small" />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">الموقع</Typography>
                                            <Typography fontWeight="700">{request.location} | قسم {request.department || 'عام'}</Typography>
                                        </Box>
                                    </Stack>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'secondary.main', borderRadius: '50%', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Category fontSize="small" />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">التصنيف</Typography>
                                            <Typography fontWeight="700">{getCategoryLabel(request.category)}</Typography>
                                        </Box>
                                    </Stack>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'error.main', borderRadius: '50%', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <PriorityHigh fontSize="small" />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">الأولوية</Typography>
                                            <Typography fontWeight="700" color={request.priority === 'URGENT' || request.priority === 'HIGH' ? 'error.main' : 'inherit'}>
                                                {getPriorityLabel(request.priority)}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ width: 40, height: 40, bgcolor: 'info.main', borderRadius: '50%', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Schedule fontSize="small" />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary">تاريخ الطلب</Typography>
                                            <Typography fontWeight="700">{formatDate(request.createdAt)}</Typography>
                                        </Box>
                                    </Stack>
                                </Grid>
                            </Grid>
                        </Paper>

                        {/* Image Gallery */}
                        {request.images && Array.isArray(request.images) && request.images.length > 0 && (
                            <Box mb={4}>
                                <ImageGallery title="Attachments" images={request.images} />
                            </Box>
                        )}

                        {/* Timeline */}
                        <Typography variant="h6" fontWeight="800" mb={2}>مخطط سير العمل</Typography>
                        <Paper sx={{ p: 4, borderRadius: '24px', border: '1px solid #eee', mb: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                           <Timeline events={getTimelineEvents()} />
                        </Paper>
                    </Grid>

                    {/* Right Column: People & Actions */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card sx={{ borderRadius: '24px', mb: 3, border: '1px solid #eee', boxShadow: 'none' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>مقدم الطلب</Typography>
                                {(user?.role === 'ADMIN' || user?.role === 'TECHNICIAN') ? (
                                    <>
                                        <Stack direction="row" spacing={2} alignItems="center" mb={1}>
                                            <Avatar sx={{ bgcolor: 'primary.main', color: '#ffffff' }}>
                                                {(request.requesterName || request.requester?.fullName)?.[0]}
                                            </Avatar>
                                            <Box>
                                                <Typography fontWeight="700">{request.requesterName || request.requester?.fullName}</Typography>
                                                <Typography variant="caption" color="text.secondary">{request.requester?.department}</Typography>
                                            </Box>
                                        </Stack>
                                        {request.contactPhone && (
                                            <Box display="flex" alignItems="center" gap={1} mt={1} color="text.secondary">
                                                <Phone fontSize="small" />
                                                <Typography variant="body2">{request.contactPhone}</Typography>
                                            </Box>
                                        )}
                                    </>
                                ) : (
                                    <Box py={1} sx={{ bgcolor: 'grey.50', borderRadius: '8px', textAlign: 'center', border: '1px dashed #ccc' }}>
                                        <Typography variant="caption" color="text.secondary">المعلومات سرية للمسؤولين فقط</Typography>
                                    </Box>
                                )}

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>الفني المسؤول</Typography>
                                {request.assignedTechnician ? (
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Avatar sx={{ bgcolor: 'secondary.main', color: '#ffffff' }}>{request.assignedTechnician.fullName[0]}</Avatar>
                                        <Box>
                                            <Typography fontWeight="700">{request.assignedTechnician.fullName}</Typography>
                                            <Typography variant="caption" color="text.secondary">الدعم الفني</Typography>
                                        </Box>
                                    </Stack>
                                ) : (
                                    <Box py={2} textAlign="center" sx={{ border: '1px dashed #ccc', borderRadius: '12px' }}>
                                        <Typography variant="caption" color="text.secondary">لم يتم تعيين فني بعد</Typography>
                                        {(user?.role === 'ADMIN') && (
                                            <Button size="small" sx={{ mt: 1, display: 'block', mx: 'auto' }}>Assign Now</Button>
                                        )}
                                    </Box>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Notes / Comments Section */}
                        <Box sx={{ mt: 4 }}>
                            <Typography variant="h6" fontWeight="800" mb={2} display="flex" alignItems="center" gap={1}>
                                <CommentIcon color="primary" fontSize="small" />
                                التعليقات والتحديثات
                            </Typography>
                            {!request.comments || request.comments.length === 0 ? (
                                <EmptyState
                                    icon={<CommentIcon sx={{ fontSize: 40 }} />}
                                    title="لا توجد تعليقات بعد"
                                    description="لم يتم إضافة أي تعليقات على هذا الطلب"
                                />
                            ) : (
                                <Stack spacing={2} mb={3}>
                                    {request.comments?.map((c) => (
                                        <Box key={c.id} sx={{ p: 2, bgcolor: 'white', border: '1px solid #eee', borderRadius: '16px' }}>
                                            <Box display="flex" justifyContent="space-between" mb={1}>
                                                <Typography variant="caption" fontWeight="800">{c.user?.fullName}</Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDateTime(c.createdAt)}
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2">{c.comment}</Typography>
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                        </Box>

                        {(user?.role === 'ADMIN' || user?.role === 'TECHNICIAN') && (
                            <Box sx={{ mt: 4 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                    <Typography variant="h6" fontWeight="800" display="flex" alignItems="center" gap={1}>
                                        <Build color="secondary" fontSize="small" />
                                        قطع الغيار المستخدمة
                                    </Typography>
                                    <Button 
                                        size="small" 
                                        startIcon={<Add />} 
                                        onClick={() => setOpenPartDialog(true)}
                                    >
                                        إضافة
                                    </Button>
                                </Box>
                                
                                {!request.spareParts || request.spareParts.length === 0 ? (
                                    <Box p={4} textAlign="center" sx={{ bgcolor: 'gray.50', borderRadius: '16px', border: '1px dashed #ddd' }}>
                                        <Typography variant="caption" color="text.secondary">لم يتم تسجيل أي قطع غيار</Typography>
                                    </Box>
                                ) : (
                                    <Stack spacing={1}>
                                        {request.spareParts.map((usage) => (
                                            <Paper key={usage.id} elevation={0} sx={{ p: 2, border: '1px solid #eee', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Box>
                                                    <Typography variant="body2" fontWeight="bold">{usage.part?.name}</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {formatNumber(usage.quantity)} {usage.part?.unit} × {formatCurrency(usage.part?.cost || 0)}
                                                    </Typography>
                                                </Box>
                                                <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                                                    {formatCurrency(usage.quantity * (usage.part?.cost || 0))}
                                                </Typography>
                                            </Paper>
                                        ))}
                                        <Box display="flex" justifyContent="space-between" pt={2} px={1}>
                                            <Typography variant="subtitle2" fontWeight="bold">إجمالي التكلفة:</Typography>
                                            <Typography variant="subtitle2" fontWeight="bold" color="primary.dark">
                                                {formatCurrency(request.spareParts.reduce((acc: number, curr) => acc + (curr.quantity * (curr.part?.cost || 0)), 0))}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                )}
                            </Box>
                        )}
                    </Grid>
                </Grid>

                 {/* Add Spare Part Dialog */}
                 <Dialog 
                    open={openPartDialog} 
                    onClose={() => setOpenPartDialog(false)} 
                    fullWidth 
                    maxWidth="xs" 
                    fullScreen={isMobile}
                    TransitionComponent={isMobile ? Transition : undefined}
                    PaperProps={{ sx: { borderRadius: isMobile ? 0 : '24px' } }}
                >
                    <DialogTitle fontWeight="bold" sx={{ pt: isMobile ? 3 : 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            إضافة قطع غيار
                            {isMobile && (
                                <IconButton onClick={() => setOpenPartDialog(false)} edge="end">
                                    <Close />
                                </IconButton>
                            )}
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Box mt={2}>
                            <TextField
                                select
                                fullWidth
                                label="اختر القطعة"
                                value={selectedPart}
                                onChange={(e) => setSelectedPart(e.target.value)}
                                sx={{ mb: 2 }}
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
                    <DialogActions sx={{ p: 3 }}>
                        <Button onClick={() => setOpenPartDialog(false)} sx={{ borderRadius: '12px' }}>إلغاء</Button>
                        <Button 
                            variant="contained" 
                            onClick={handleAddPartUsage}
                            disabled={submittingPart || !selectedPart || partQuantity < 1}
                            sx={{ borderRadius: '12px' }}
                        >
                            {submittingPart ? <CircularProgress size={20} color="inherit" /> : 'إضافة'}
                        </Button>
                    </DialogActions>
            </Dialog>
            </PageTransition>
        </PageContainer>
    );
};

export default RequestDetail;
