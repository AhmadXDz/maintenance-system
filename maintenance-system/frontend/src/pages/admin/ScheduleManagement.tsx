import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    CircularProgress,
    Snackbar,
    MenuItem,
    Chip,
    Switch,
    Tooltip,
    useMediaQuery,
    useTheme,
    Slide,
    Card,
    CardContent,
    Divider,
    Stack,
    InputAdornment
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import React from 'react';
import {
    Add,
    Edit,
    Delete,
    ArrowForward,
    CalendarMonth,

    Search
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

import PageContainer from '../../components/layout/PageContainer';
import EmptyState from '../../components/common/EmptyState';
import PageTransition from '../../components/common/PageTransition';
import { formatDateTime } from '../../utils/formatUtils';

interface Schedule {
    id: string;
    title: string;
    description: string;
    frequency: string;
    startDate: string;
    nextRun: string;
    lastRun: string | null;
    isActive: boolean;
    priority: string;
    category: string;
    location: string;
    department: string;
    createdBy?: { fullName: string };
}

const emptyForm = {
    title: '',
    description: '',
    frequency: 'MONTHLY',
    startDate: new Date().toISOString().split('T')[0],
    priority: 'MEDIUM',
    category: 'OTHER',
    location: '',
    department: ''
};

const frequencyLabels: Record<string, string> = {
    DAILY: 'يومي',
    WEEKLY: 'أسبوعي',
    MONTHLY: 'شهري',
    YEARLY: 'سنوي'
};

const priorityLabels: Record<string, string> = {
    URGENT: 'عاجل',
    HIGH: 'مرتفع',
    MEDIUM: 'متوسط',
    LOW: 'منخفض'
};

const categoryLabels: Record<string, string> = {
    ELECTRICAL: 'كهربائي',
    PLUMBING: 'سباكة',
    HVAC: 'تكييف وتهوية',
    FURNITURE: 'أثاث',
    EQUIPMENT: 'معدات',
    OTHER: 'أخرى'
};

const priorityColors: Record<string, 'error' | 'warning' | 'info' | 'default'> = {
    URGENT: 'error',
    HIGH: 'warning',
    MEDIUM: 'info',
    LOW: 'default'
};

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const ScheduleManagement = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
        open: false,
        message: '',
        severity: 'info',
    });

    const fetchSchedules = async () => {
        try {
            setLoading(true);
            const response = await api.get('/schedules');
            setSchedules(response.data.data);
        } catch {
            setError('فشل في تحميل جداول الصيانة');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedules();
    }, []);

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setOpenDialog(true);
    };

    const handleOpenEdit = (schedule: Schedule) => {
        setEditingId(schedule.id);
        setFormData({
            title: schedule.title,
            description: schedule.description || '',
            frequency: schedule.frequency,
            startDate: schedule.startDate?.split('T')[0] || '',
            priority: schedule.priority,
            category: schedule.category,
            location: schedule.location,
            department: schedule.department || ''
        });
        setOpenDialog(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا الجدول؟')) return;
        try {
            await api.delete(`/schedules/${id}`);
            setSnackbar({ open: true, message: 'تم حذف الجدول بنجاح', severity: 'success' });
            fetchSchedules();
        } catch {
            setSnackbar({ open: true, message: 'فشل في حذف الجدول', severity: 'error' });
        }
    };

    const handleToggleActive = async (schedule: Schedule) => {
        try {
            await api.patch(`/schedules/${schedule.id}`, { isActive: !schedule.isActive });
            setSnackbar({ 
                open: true, 
                message: schedule.isActive ? 'تم تعطيل الجدول' : 'تم تفعيل الجدول', 
                severity: 'success' 
            });
            fetchSchedules();
        } catch {
            setSnackbar({ open: true, message: 'فشل في تحديث حالة الجدول', severity: 'error' });
        }
    };

    const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
    };

    const handleSave = async () => {
        if (!formData.title || !formData.location) {
            setSnackbar({ open: true, message: 'عنوان الجدول والموقع مطلوبان', severity: 'error' });
            return;
        }

        try {
            setSaving(true);
            if (editingId) {
                await api.patch(`/schedules/${editingId}`, formData);
                setSnackbar({ open: true, message: 'تم تحديث الجدول بنجاح', severity: 'success' });
            } else {
                await api.post('/schedules', formData);
                setSnackbar({ open: true, message: 'تم إنشاء الجدول بنجاح', severity: 'success' });
            }
            setOpenDialog(false);
            fetchSchedules();
        } catch (err: unknown) {
            console.error('Save schedule error:', err);
            const errorMessage = err instanceof Error ? err.message : 'فشل في حفظ البيانات';
            // @ts-expect-error - response might not exist on error object
            const responseMessage = err?.response?.data?.message;
            setSnackbar({ open: true, message: responseMessage || errorMessage, severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    // Use standard formatDateTime (Latin numerals 0-9) as requested (avoiding Eastern Arabic/Hindi numerals)
    const formatLocalizedDateTime = (dateStr: string | null) => {
        if (!dateStr) return '—';
        return formatDateTime(dateStr);
    };

    const filteredSchedules = schedules.filter(schedule => 
        schedule.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        schedule.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        schedule.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                <Box mb={5} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={3}>
                    <Box display="flex" alignItems="center" gap={2}>
                        <IconButton 
                            onClick={() => navigate('/dashboard')} 
                            sx={{ 
                                bgcolor: 'white', 
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                                '&:hover': { bgcolor: 'grey.50' } 
                            }}
                        >
                            <ArrowForward />
                        </IconButton>
                        <Box>
                             <Typography variant="h4" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #7C3AED 30%, #8B5CF6 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 1 }}>
                                الجدولة والصيانة الدورية
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                إدارة جداول الصيانة التلقائية والمهام الدورية
                            </Typography>
                        </Box>
                    </Box>
                    <Box display="flex" gap={2} alignItems="center">
                        {user?.role === 'ADMIN' && (
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={handleOpenCreate}
                                sx={{ borderRadius: '12px', px: 3, height: 48, bgcolor: '#7C3AED', '&:hover': { bgcolor: '#6D28D9' } }}
                            >
                                إضافة جدول
                            </Button>
                        )}
                    </Box>
                </Box>

                {error && (
                     <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    </motion.div>
                )}

                {/* Stats Section */}


                <Paper sx={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 24px rgba(0,0,0,0.02)' }}>
                    {/* Toolbar */}
                    <Box p={3} borderBottom="1px solid" borderColor="divider" display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                        <Typography variant="h6" fontWeight="bold">قائمة الجداول</Typography>
                         <TextField
                            placeholder="بحث في الجداول..."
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

                    {isMobile ? (
                        <Stack spacing={2}>
                            {loading ? (
                                <CircularProgress sx={{ mx: 'auto', my: 4 }} />
                            ) : filteredSchedules.length === 0 ? (
                                <EmptyState
                                    icon={<CalendarMonth sx={{ fontSize: 48, color: 'inherit' }} />}
                                    title="لا توجد جداول صيانة"
                                    description={searchQuery ? "لم يتم العثور على نتائج" : "يمكنك إضافة جداول جديدة لإنشاء طلبات صيانة دورية تلقائياً"}
                                    actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة جدول جديد' : undefined}
                                    onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                                />
                            ) : (
                                filteredSchedules.map((schedule) => (
                                    <Card key={schedule.id} sx={{ borderRadius: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', opacity: schedule.isActive ? 1 : 0.6 }}>
                                        <CardContent sx={{ p: 2 }}>
                                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                                                <Box>
                                                    <Typography variant="subtitle1" fontWeight="800">
                                                        {schedule.title}
                                                    </Typography>
                                                    {schedule.description && (
                                                        <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                            {schedule.description}
                                                        </Typography>
                                                    )}
                                                </Box>
                                                {user?.role === 'ADMIN' ? (
                                                    <Switch
                                                        checked={schedule.isActive}
                                                        onChange={() => handleToggleActive(schedule)}
                                                        color="success"
                                                        size="small"
                                                    />
                                                ) : (
                                                    <Chip 
                                                        label={schedule.isActive ? 'نشط' : 'متوقف'} 
                                                        color={schedule.isActive ? 'success' : 'default'}
                                                        size="small"
                                                        sx={{ borderRadius: '6px', height: 24 }}
                                                    />
                                                )}
                                            </Box>
                                            
                                            <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                                                <Chip
                                                    label={frequencyLabels[schedule.frequency] || schedule.frequency}
                                                    size="small"
                                                    variant="outlined"
                                                    color="primary"
                                                    sx={{ borderRadius: '8px', fontWeight: 600 }}
                                                />
                                                <Chip
                                                    label={priorityLabels[schedule.priority] || schedule.priority}
                                                    size="small"
                                                    color={priorityColors[schedule.priority] || 'default'}
                                                    sx={{ borderRadius: '8px', fontWeight: 600 }}
                                                />
                                                <Chip label={categoryLabels[schedule.category] || schedule.category} size="small" sx={{ borderRadius: '8px' }} />
                                            </Box>

                                            <Box display="flex" flexDirection="column" gap={0.5} mb={2}>
                                                <Typography variant="caption" color="text.secondary">
                                                    الموقع: {schedule.location}
                                                </Typography>
                                                <Box display="flex" justifyContent="space-between">
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                                        آخر: {formatLocalizedDateTime(schedule.lastRun)}
                                                    </Typography>
                                                    <Typography variant="caption" fontWeight="bold" color={schedule.isActive ? 'primary.main' : 'text.disabled'} sx={{ fontFamily: 'monospace' }}>
                                                        القادم: {formatLocalizedDateTime(schedule.nextRun)}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            {user?.role === 'ADMIN' && (
                                                <>
                                                    <Divider sx={{ my: 1.5 }} />
                                                    <Box display="flex" justifyContent="flex-end" gap={1}>
                                                        <Button 
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() => handleOpenEdit(schedule)}
                                                            startIcon={<Edit />}
                                                            sx={{ borderRadius: '10px' }}
                                                        >
                                                            تعديل
                                                        </Button>
                                                        <IconButton 
                                                            size="small"
                                                            onClick={() => handleDelete(schedule.id)}
                                                            color="error"
                                                            sx={{ bgcolor: 'error.lighter', borderRadius: '10px' }}
                                                        >
                                                            <Delete fontSize="small" />
                                                        </IconButton>
                                                    </Box>
                                                </>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </Stack>
                    ) : (
                        <TableContainer sx={{ maxHeight: 600 }}>
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>العنوان</TableCell>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>التكرار</TableCell>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الأولوية</TableCell>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الفئة</TableCell>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الموقع</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>آخر تشغيل</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>التشغيل القادم</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الحالة</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الإجراءات</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={9} align="center" sx={{ py: 8 }}>
                                                <CircularProgress size={24} />
                                            </TableCell>
                                        </TableRow>
                                    ) : filteredSchedules.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={9}>
                                                <EmptyState
                                                    icon={<CalendarMonth sx={{ fontSize: 48, color: 'inherit' }} />}
                                                    title="لا توجد جداول صيانة"
                                                    description={searchQuery ? "لم يتم العثور على نتائج" : "يمكنك إضافة جداول جديدة لإنشاء طلبات صيانة دورية تلقائياً"}
                                                    actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة جدول جديد' : undefined}
                                                    onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredSchedules.map((schedule) => (
                                            <TableRow key={schedule.id} hover sx={{ opacity: schedule.isActive ? 1 : 0.6, transition: '0.2s' }}>
                                                <TableCell>
                                                    <Typography fontWeight="bold" variant="subtitle2">{schedule.title}</Typography>
                                                    {schedule.description && (
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                            {schedule.description}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={frequencyLabels[schedule.frequency] || schedule.frequency}
                                                        size="small"
                                                        variant="outlined"
                                                        color="primary"
                                                        sx={{ borderRadius: '8px', fontWeight: 600 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={priorityLabels[schedule.priority] || schedule.priority}
                                                        size="small"
                                                        color={priorityColors[schedule.priority] || 'default'}
                                                        sx={{ borderRadius: '8px', fontWeight: 600 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{categoryLabels[schedule.category] || schedule.category}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{schedule.location}</Typography>
                                                </TableCell>
                                                 <TableCell align="center">
                                                    <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                                        {formatLocalizedDateTime(schedule.lastRun)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2" fontWeight="bold" color={schedule.isActive ? 'primary.main' : 'text.disabled'} sx={{ fontFamily: 'monospace' }}>
                                                        {formatLocalizedDateTime(schedule.nextRun)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    {user?.role === 'ADMIN' ? (
                                                        <Tooltip title={schedule.isActive ? 'تعطيل' : 'تفعيل'}>
                                                            <Switch
                                                                checked={schedule.isActive}
                                                                onChange={() => handleToggleActive(schedule)}
                                                                color="success"
                                                                size="small"
                                                            />
                                                        </Tooltip>
                                                    ) : (
                                                        <Chip 
                                                            label={schedule.isActive ? 'نشط' : 'متوقف'} 
                                                            color={schedule.isActive ? 'success' : 'default'}
                                                            size="small"
                                                            sx={{ borderRadius: '6px' }}
                                                        />
                                                    )}
                                                </TableCell>
                                                <TableCell align="center">
                                                    {user?.role === 'ADMIN' && (
                                                        <Box display="flex" justifyContent="center" gap={1} sx={{ whiteSpace: 'nowrap', minWidth: 100 }}>
                                                            <Tooltip title="تعديل">
                                                                <IconButton size="small" sx={{ bgcolor: 'primary.light', color: 'primary.main', '&:hover': { bgcolor: 'primary.main', color: 'white' } }} onClick={() => handleOpenEdit(schedule)}>
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="حذف">
                                                                <IconButton size="small" sx={{ bgcolor: 'error.light', color: 'error.main', '&:hover': { bgcolor: 'error.main', color: 'white' } }} onClick={() => handleDelete(schedule.id)}>
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>

                {/* Dialog for Add/Edit */}
                <Dialog 
                    open={openDialog} 
                    onClose={() => setOpenDialog(false)} 
                    fullWidth 
                    maxWidth="sm"
                    fullScreen={isMobile}
                    TransitionComponent={isMobile ? Transition : undefined}
                    PaperProps={{
                        sx: { borderRadius: isMobile ? 0 : '24px', p: isMobile ? 0 : 1 }
                    }}
                >
                    <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 1 }}>
                        {editingId ? 'تعديل جدول الصيانة' : 'إضافة جدول صيانة جديد'}
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <TextField
                                fullWidth
                                label="عنوان الجدول *"
                                value={formData.title}
                                onChange={handleChange('title')}
                                placeholder="مثال: صيانة أجهزة التكييف المركزي"
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth
                                label="الوصف"
                                value={formData.description}
                                onChange={handleChange('description')}
                                multiline
                                rows={2}
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                            <Box display="flex" gap={2}>
                                <TextField
                                    select
                                    fullWidth
                                    label="التكرار *"
                                    value={formData.frequency}
                                    onChange={handleChange('frequency')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                >
                                    <MenuItem value="DAILY">يومي</MenuItem>
                                    <MenuItem value="WEEKLY">أسبوعي</MenuItem>
                                    <MenuItem value="MONTHLY">شهري</MenuItem>
                                    <MenuItem value="YEARLY">سنوي</MenuItem>
                                </TextField>
                                <TextField
                                    fullWidth
                                    label="تاريخ البدء *"
                                    type="date"
                                    value={formData.startDate}
                                    onChange={handleChange('startDate')}
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                            </Box>
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="الأولوية"
                                    value={formData.priority}
                                    onChange={handleChange('priority')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                >
                                    <MenuItem value="URGENT">عاجل</MenuItem>
                                    <MenuItem value="HIGH">مرتفع</MenuItem>
                                    <MenuItem value="MEDIUM">متوسط</MenuItem>
                                    <MenuItem value="LOW">منخفض</MenuItem>
                                </TextField>
                                <TextField
                                    select
                                    fullWidth
                                    label="الفئة"
                                    value={formData.category}
                                    onChange={handleChange('category')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                >
                                    <MenuItem value="ELECTRICAL">كهربائي</MenuItem>
                                    <MenuItem value="PLUMBING">سباكة</MenuItem>
                                    <MenuItem value="HVAC">تكييف وتهوية</MenuItem>
                                    <MenuItem value="FURNITURE">أثاث</MenuItem>
                                    <MenuItem value="EQUIPMENT">معدات</MenuItem>
                                    <MenuItem value="OTHER">أخرى</MenuItem>
                                </TextField>
                            </Box>
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField
                                    fullWidth
                                    label="الموقع *"
                                    value={formData.location}
                                    onChange={handleChange('location')}
                                    placeholder="مثال: المبنى الرئيسي - الطابق الثاني"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                                <TextField
                                    fullWidth
                                    label="القسم"
                                    value={formData.department}
                                    onChange={handleChange('department')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                            </Box>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ p: 3 }}>
                        <Button 
                            onClick={() => setOpenDialog(false)}
                            sx={{ borderRadius: '12px', px: 3, fontWeight: 'bold' }}
                            color="inherit"
                        >
                            إلغاء
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            disabled={saving}
                            sx={{ borderRadius: '12px', px: 4, py: 1, fontWeight: 'bold', bgcolor: '#7C3AED', '&:hover': { bgcolor: '#6D28D9' }, boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)' }}
                        >
                            {saving ? <CircularProgress size={24} color="inherit" /> : 'حفظ'}
                        </Button>
                    </DialogActions>
                </Dialog>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                        {snackbar.message}
                    </Alert>
            </Snackbar>
            </PageTransition>
        </PageContainer>
    );
};

export default ScheduleManagement;
