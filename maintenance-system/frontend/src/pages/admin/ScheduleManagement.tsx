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
    Switch,
    Chip,
    InputAdornment,
    Grid,
    Stack,
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    CalendarMonth,
    Search,
    CheckCircle,
    PauseCircle,
    PriorityHigh,
    EventRepeat,
    Bolt,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

import PageContainer from '../../components/layout/PageContainer';
import EmptyState from '../../components/common/EmptyState';
import PageTransition from '../../components/common/PageTransition';
import { formatDateTime, formatNumber } from '../../utils/formatUtils';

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
    department: '',
};

const frequencyLabels: Record<string, string> = {
    DAILY: 'يومي',
    WEEKLY: 'أسبوعي',
    MONTHLY: 'شهري',
    YEARLY: 'سنوي',
};

const priorityLabels: Record<string, string> = {
    URGENT: 'عاجل',
    HIGH: 'مرتفع',
    MEDIUM: 'متوسط',
    LOW: 'منخفض',
};

const categoryLabels: Record<string, string> = {
    ELECTRICAL: 'كهربائي',
    PLUMBING: 'سباكة',
    HVAC: 'تكييف وتهوية',
    FURNITURE: 'أثاث',
    EQUIPMENT: 'معدات',
    OTHER: 'أخرى',
};

// ── Priority config ──────────────────────────────────────────
const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
    URGENT: { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
    HIGH:   { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
    MEDIUM: { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
    LOW:    { color: '#94A3B8', bg: '#F8FAFC', border: '#E2E8F0' },
};

// ── Frequency config ──────────────────────────────────────────
const frequencyConfig: Record<string, { color: string; bg: string; border: string }> = {
    DAILY:   { color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
    WEEKLY:  { color: '#0EA5E9', bg: '#F0F9FF', border: '#BAE6FD' },
    MONTHLY: { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
    YEARLY:  { color: '#10B981', bg: '#F0FDF4', border: '#BBF7D0' },
};

const ScheduleManagement = () => {
    const { user } = useAuthStore();
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
        open: false, message: '', severity: 'info',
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

    useEffect(() => { fetchSchedules(); }, []);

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
            department: schedule.department || '',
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
            setSnackbar({ open: true, message: schedule.isActive ? 'تم تعطيل الجدول' : 'تم تفعيل الجدول', severity: 'success' });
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

    const formatLocalizedDateTime = (dateStr: string | null) => {
        if (!dateStr) return '—';
        return formatDateTime(dateStr);
    };

    const filteredSchedules = schedules.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // ── Derived stats ──────────────────────────────────────────
    const totalSchedules  = schedules.length;
    const activeSchedules = schedules.filter(s => s.isActive).length;
    const urgentCount     = schedules.filter(s => s.priority === 'URGENT' && s.isActive).length;
    const todaySchedules  = schedules.filter(s => {
        if (!s.nextRun || !s.isActive) return false;
        const next = new Date(s.nextRun);
        const now  = new Date();
        return next.toDateString() === now.toDateString();
    }).length;

    const statItems = [
        { label: 'إجمالي الجداول',     value: totalSchedules,  color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <CalendarMonth /> },
        { label: 'جداول نشطة',         value: activeSchedules, color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0', icon: <CheckCircle /> },
        { label: 'عاجلة ونشطة',        value: urgentCount,     color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', icon: <Bolt />,  pulse: urgentCount > 0 },
        { label: 'مجدولة اليوم',       value: todaySchedules,  color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE', icon: <EventRepeat /> },
    ];

    const tableHeaders = ['المهمة', 'التكرار', 'الأولوية', 'الفئة', 'الموقع', 'آخر تشغيل', 'التشغيل القادم', 'الحالة'];
    if (user?.role === 'ADMIN') tableHeaders.push('الإجراءات');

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
                    {/* Background circles */}
                    {[
                        { top: -50,  right: -50, size: 220, opacity: 0.07 },
                        { bottom: -70, left: 60, size: 300, opacity: 0.05 },
                        { top: '30%', right: '25%', size: 160, opacity: 0.04 },
                    ].map((c, i) => (
                        <Box key={i} sx={{
                            position: 'absolute', ...c,
                            width: c.size, height: c.size, borderRadius: '50%',
                            bgcolor: `rgba(255,255,255,${c.opacity})`, pointerEvents: 'none',
                        }} />
                    ))}
                    {/* Grid mesh */}
                    <Box sx={{
                        position: 'absolute', inset: 0, pointerEvents: 'none',
                        backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
                        backgroundSize: '50px 50px',
                    }} />

                    <Box display="flex" alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between"
                        flexDirection={{ xs: 'column', sm: 'row' }} gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
                        <Box display="flex" alignItems="center" gap={2.5}>
                            <Box sx={{
                                width: 52, height: 52, borderRadius: '14px', flexShrink: 0,
                                bgcolor: 'rgba(255,255,255,0.15)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255,255,255,0.25)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                            }}>
                                <CalendarMonth sx={{ color: 'white', fontSize: 28 }} />
                            </Box>
                            <Box>
                                <Typography sx={{
                                    fontFamily: "'Cairo',sans-serif", fontWeight: 900,
                                    fontSize: { xs: '1.35rem', sm: '1.7rem' },
                                    color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em',
                                }}>
                                    جدولة الصيانة الدورية
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                    إدارة جداول الصيانة التلقائية والمهام الدورية
                                </Typography>
                            </Box>
                        </Box>

                        {user?.role === 'ADMIN' && (
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={handleOpenCreate}
                                sx={{
                                    bgcolor: 'rgba(255,255,255,0.18)',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    color: 'white',
                                    fontFamily: "'Cairo',sans-serif",
                                    fontWeight: 700,
                                    borderRadius: '12px',
                                    px: 3, py: 1.2,
                                    whiteSpace: 'nowrap',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' },
                                    boxShadow: 'none',
                                }}
                            >
                                إضافة جدول
                            </Button>
                        )}
                    </Box>
                </Box>

                {error && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    </motion.div>
                )}

                {/* ═══════════════════════════════════════════════
                    STAT CARDS
                ═══════════════════════════════════════════════ */}
                <Grid container spacing={2.5} mb={3.5}>
                    {statItems.map((item, i) => (
                        <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                            <Paper elevation={0} sx={{
                                p: { xs: 2, sm: 2.5 },
                                borderRadius: '14px',
                                border: `1px solid ${item.border}`,
                                bgcolor: item.bg,
                                boxShadow: `0 2px 10px ${item.color}12`,
                                display: 'flex', alignItems: 'center', gap: 2,
                                transition: 'all 0.2s ease',
                                '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 6px 20px ${item.color}20` },
                            }}>
                                <Box sx={{
                                    width: 46, height: 46, borderRadius: '12px', flexShrink: 0,
                                    bgcolor: `${item.color}18`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    '& svg': { fontSize: 24, color: item.color },
                                    ...('pulse' in item && item.pulse ? {
                                        animation: 'sch-pulse 1.6s infinite',
                                        '@keyframes sch-pulse': {
                                            '0%':   { boxShadow: `0 0 0 0 ${item.color}80` },
                                            '70%':  { boxShadow: `0 0 0 9px ${item.color}00` },
                                            '100%': { boxShadow: `0 0 0 0 ${item.color}00` },
                                        },
                                    } : {}),
                                }}>
                                    {item.icon}
                                </Box>
                                <Box>
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: '1.7rem', color: '#0F172A', lineHeight: 1 }}>
                                        {formatNumber(item.value)}
                                    </Typography>
                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: item.color, fontWeight: 600, mt: 0.2 }}>
                                        {item.label}
                                    </Typography>
                                </Box>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>

                {/* ═══════════════════════════════════════════════
                    MAIN TABLE CARD
                ═══════════════════════════════════════════════ */}
                <Paper elevation={0} sx={{
                    borderRadius: '20px',
                    overflow: 'hidden',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                    transition: 'box-shadow 0.2s ease',
                    '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
                    borderTop: '3px solid #8B5CF6',
                }}>
                    {/* Toolbar */}
                    <Box sx={{
                        px: 3, py: 2.25,
                        borderBottom: '1px solid #F1F5F9',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        bgcolor: '#FAFBFC',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 2,
                    }}>
                        <Box>
                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                                قائمة الجداول
                            </Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', mt: 0.1 }}>
                                {formatNumber(filteredSchedules.length)} جدول
                            </Typography>
                        </Box>
                        <TextField
                            placeholder="بحث في الجداول..."
                            size="small"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><Search sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment>,
                                sx: {
                                    borderRadius: '10px',
                                    bgcolor: 'white',
                                    border: '1px solid #E2E8F0',
                                    '& fieldset': { border: 'none' },
                                    fontFamily: "'Tajawal',sans-serif",
                                }
                            }}
                            sx={{ width: { xs: '100%', sm: 280 } }}
                        />
                    </Box>

                    {loading ? (
                        <Box p={8} textAlign="center">
                            <CircularProgress size={36} thickness={3} sx={{ color: '#8B5CF6' }} />
                        </Box>
                    ) : filteredSchedules.length === 0 ? (
                        <Box p={4}>
                            <EmptyState
                                icon={<CalendarMonth sx={{ fontSize: 48, color: 'inherit' }} />}
                                title="لا توجد جداول صيانة"
                                description={searchQuery ? 'لم يتم العثور على نتائج' : 'يمكنك إضافة جداول جديدة لإنشاء طلبات صيانة دورية تلقائياً'}
                                actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة جدول جديد' : undefined}
                                onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                            />
                        </Box>
                    ) : (
                        <>
                            {/* ── Mobile cards: xs / sm ── */}
                            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5, p: 2 }}>
                                {filteredSchedules.map((schedule, idx) => {
                                    const pCfg = priorityConfig[schedule.priority] || priorityConfig.LOW;
                                    const fCfg = frequencyConfig[schedule.frequency] || frequencyConfig.MONTHLY;

                                    return (
                                        <motion.div key={schedule.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}>
                                            <Paper sx={{
                                                p: 2, borderRadius: '16px', border: '1px solid #E2E8F0', bgcolor: 'white',
                                                transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
                                                '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.06)' },
                                                opacity: schedule.isActive ? 1 : 0.75,
                                            }}>
                                                {/* Category bar */}
                                                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, bgcolor: fCfg.color }} />

                                                <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
                                                    <Box display="flex" gap={1.5}>
                                                        <Box sx={{
                                                            width: 40, height: 40, borderRadius: '10px', flexShrink: 0,
                                                            bgcolor: schedule.isActive ? '#F0FDF4' : '#F8FAFC',
                                                            border: `1px solid ${schedule.isActive ? '#BBF7D0' : '#E2E8F0'}`,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            '& svg': { fontSize: 20, color: schedule.isActive ? '#22C55E' : '#94A3B8' },
                                                        }}>
                                                            {schedule.isActive ? <CheckCircle /> : <PauseCircle />}
                                                        </Box>
                                                        <Box>
                                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.92rem', color: '#0F172A' }}>
                                                                {schedule.title}
                                                            </Typography>
                                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#64748B' }}>
                                                                {schedule.location}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                    <Box display="flex" alignItems="center" gap={0.5} sx={{ px: 1, py: 0.3, bgcolor: pCfg.bg, border: `1px solid ${pCfg.border}`, borderRadius: '6px' }}>
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.72rem', color: pCfg.color }}>
                                                            {priorityLabels[schedule.priority]}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                                                    <Chip label={frequencyLabels[schedule.frequency]} size="small" sx={{ bgcolor: fCfg.bg, color: fCfg.color, border: `1px solid ${fCfg.border}`, fontFamily: "'Cairo',sans-serif", fontWeight: 600, fontSize: '0.72rem' }} />
                                                    <Chip label={categoryLabels[schedule.category]} size="small" sx={{ bgcolor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0', fontFamily: "'Tajawal',sans-serif", fontWeight: 500, fontSize: '0.72rem' }} />
                                                </Box>

                                                <Box sx={{ p: 1.5, bgcolor: '#F8FAFC', borderRadius: '10px', mb: 2 }}>
                                                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#94A3B8' }}>التشغيل القادم:</Typography>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', fontWeight: 600, color: schedule.isActive ? '#3B82F6' : '#94A3B8' }}>
                                                            {formatLocalizedDateTime(schedule.nextRun)}
                                                        </Typography>
                                                    </Box>
                                                    <Box display="flex" justifyContent="space-between">
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#94A3B8' }}>آخر تشغيل:</Typography>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#64748B' }}>
                                                            {formatLocalizedDateTime(schedule.lastRun)}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Box display="flex" alignItems="center" justifyContent="space-between">
                                                    {user?.role === 'ADMIN' ? (
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            <Switch
                                                                checked={schedule.isActive}
                                                                onChange={() => handleToggleActive(schedule)}
                                                                size="small"
                                                                sx={{
                                                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#22C55E' },
                                                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#22C55E' },
                                                                }}
                                                            />
                                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: schedule.isActive ? '#22C55E' : '#94A3B8', fontWeight: 600 }}>
                                                                {schedule.isActive ? 'نشط' : 'متوقف'}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        <Box sx={{ px: 1, py: 0.3, bgcolor: schedule.isActive ? '#F0FDF4' : '#F8FAFC', border: `1px solid ${schedule.isActive ? '#BBF7D0' : '#E2E8F0'}`, borderRadius: '6px' }}>
                                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontWeight: 700, fontSize: '0.72rem', color: schedule.isActive ? '#22C55E' : '#94A3B8' }}>
                                                                {schedule.isActive ? 'نشط' : 'متوقف'}
                                                            </Typography>
                                                        </Box>
                                                    )}

                                                    {user?.role === 'ADMIN' && (
                                                        <Box display="flex" gap={1}>
                                                            <IconButton size="small" onClick={() => handleOpenEdit(schedule)} sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', border: '1px solid #BFDBFE', borderRadius: '8px' }}>
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                            <IconButton size="small" onClick={() => handleDelete(schedule.id)} sx={{ bgcolor: '#F8FAFC', color: '#EF4444', border: '1px solid #FECACA', borderRadius: '8px' }}>
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </Box>
                                                    )}
                                                </Box>
                                            </Paper>
                                        </motion.div>
                                    );
                                })}
                            </Box>

                            {/* ── Desktop table: md+ ── */}
                            <TableContainer sx={{ maxHeight: 580, display: { xs: 'none', md: 'block' } }}>
                                <Table stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            {tableHeaders.map((h, i) => (
                                                <TableCell
                                                    key={h}
                                                    align={i >= 5 ? 'center' : 'inherit'}
                                                    sx={{
                                                        fontFamily: "'Cairo',sans-serif",
                                                        fontWeight: 700,
                                                        fontSize: '0.82rem',
                                                        color: '#64748B',
                                                        bgcolor: '#F8FAFC',
                                                        borderBottom: '1px solid #F1F5F9',
                                                        py: 1.75,
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    {h}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredSchedules.map((schedule, idx) => {
                                            const pCfg = priorityConfig[schedule.priority] || priorityConfig.LOW;
                                            const fCfg = frequencyConfig[schedule.frequency] || frequencyConfig.MONTHLY;

                                            return (
                                                <motion.tr
                                                    key={schedule.id}
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.025, duration: 0.2 }}
                                                    style={{ display: 'table-row', opacity: schedule.isActive ? 1 : 0.6 }}
                                                >
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC', minWidth: 200 }}>
                                                        <Stack direction="row" alignItems="center" spacing={1.5}>
                                                            <Box sx={{
                                                                width: 36, height: 36, borderRadius: '10px', flexShrink: 0,
                                                                bgcolor: schedule.isActive ? '#F0FDF4' : '#F8FAFC',
                                                                border: `1px solid ${schedule.isActive ? '#BBF7D0' : '#E2E8F0'}`,
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                '& svg': { fontSize: 18, color: schedule.isActive ? '#22C55E' : '#94A3B8' },
                                                            }}>
                                                                {schedule.isActive ? <CheckCircle /> : <PauseCircle />}
                                                            </Box>
                                                            <Box>
                                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                                                                    {schedule.title}
                                                                </Typography>
                                                                {schedule.description && (
                                                                    <Typography sx={{
                                                                        fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: '#94A3B8',
                                                                        display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden', maxWidth: 220,
                                                                    }}>
                                                                        {schedule.description}
                                                                    </Typography>
                                                                )}
                                                            </Box>
                                                        </Stack>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1.25, py: 0.45, bgcolor: fCfg.bg, border: `1px solid ${fCfg.border}`, borderRadius: '8px' }}>
                                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.78rem', color: fCfg.color }}>
                                                                {frequencyLabels[schedule.frequency]}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1.25, py: 0.45, bgcolor: pCfg.bg, border: `1px solid ${pCfg.border}`, borderRadius: '8px' }}>
                                                            {schedule.priority === 'URGENT' && <PriorityHigh sx={{ fontSize: 13, color: pCfg.color }} />}
                                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.78rem', color: pCfg.color }}>
                                                                {priorityLabels[schedule.priority]}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#475569' }}>
                                                            {categoryLabels[schedule.category]}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#64748B', maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {schedule.location}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: '#94A3B8' }}>
                                                            {formatLocalizedDateTime(schedule.lastRun)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', fontWeight: 600, color: schedule.isActive ? '#3B82F6' : '#CBD5E1' }}>
                                                            {formatLocalizedDateTime(schedule.nextRun)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        {user?.role === 'ADMIN' ? (
                                                            <Switch
                                                                checked={schedule.isActive}
                                                                onChange={() => handleToggleActive(schedule)}
                                                                size="small"
                                                                sx={{
                                                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#22C55E' },
                                                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#22C55E' },
                                                                }}
                                                            />
                                                        ) : (
                                                            <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1.25, py: 0.45, bgcolor: schedule.isActive ? '#F0FDF4' : '#F8FAFC', border: `1px solid ${schedule.isActive ? '#BBF7D0' : '#E2E8F0'}`, borderRadius: '8px' }}>
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontWeight: 700, fontSize: '0.78rem', color: schedule.isActive ? '#22C55E' : '#94A3B8' }}>
                                                                    {schedule.isActive ? 'نشط' : 'متوقف'}
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                    </TableCell>
                                                    {user?.role === 'ADMIN' && (
                                                        <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            <Box display="flex" justifyContent="center" gap={1}>
                                                                <IconButton size="small" onClick={() => handleOpenEdit(schedule)} sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', border: '1px solid #BFDBFE', borderRadius: '8px', '&:hover': { bgcolor: '#3B82F6', color: 'white' } }}>
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                                <IconButton size="small" onClick={() => handleDelete(schedule.id)} sx={{ bgcolor: '#F8FAFC', color: '#94A3B8', border: '1px solid #E2E8F0', borderRadius: '8px', '&:hover': { bgcolor: '#EF4444', color: 'white' } }}>
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Box>
                                                        </TableCell>
                                                    )}
                                                </motion.tr>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </Paper>

                {/* ═══════════════════════════════════════════════
                    DIALOG — إضافة / تعديل جدول
                ═══════════════════════════════════════════════ */}
                <Dialog
                    open={openDialog}
                    onClose={() => setOpenDialog(false)}
                    fullWidth
                    maxWidth="sm"
                    PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
                >
                    <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{
                            width: 42, height: 42, borderRadius: '12px',
                            background: editingId
                                ? 'linear-gradient(135deg, #F59E0B, #D97706)'
                                : 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: editingId
                                ? '0 4px 12px rgba(245,158,11,0.3)'
                                : '0 4px 12px rgba(139,92,246,0.3)',
                            flexShrink: 0,
                        }}>
                            {editingId
                                ? <Edit sx={{ color: 'white', fontSize: 22 }} />
                                : <CalendarMonth sx={{ color: 'white', fontSize: 22 }} />
                            }
                        </Box>
                        <Box>
                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.1rem', color: '#0F172A' }}>
                                {editingId ? 'تعديل جدول الصيانة' : 'إضافة جدول صيانة جديد'}
                            </Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#94A3B8', fontWeight: 500 }}>
                                {editingId ? 'قم بتحديث بيانات الجدول' : 'أدخل تفاصيل الجدول الجديد'}
                            </Typography>
                        </Box>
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
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField
                                    select fullWidth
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
                                    select fullWidth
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
                                    select fullWidth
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

                    <DialogActions sx={{ p: 3, gap: 1 }}>
                        <Button
                            onClick={() => setOpenDialog(false)}
                            sx={{ borderRadius: '12px', px: 3, fontWeight: 'bold', fontFamily: "'Cairo',sans-serif", color: '#64748B' }}
                            color="inherit"
                        >
                            إلغاء
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            disabled={saving}
                            sx={{
                                borderRadius: '12px', px: 4, py: 1.1,
                                fontWeight: 700,
                                fontFamily: "'Cairo',sans-serif",
                                background: editingId
                                    ? 'linear-gradient(135deg, #F59E0B, #D97706)'
                                    : 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                                boxShadow: editingId
                                    ? '0 4px 14px rgba(245,158,11,0.35)'
                                    : '0 4px 14px rgba(139,92,246,0.35)',
                                '&:hover': {
                                    boxShadow: editingId
                                        ? '0 6px 20px rgba(245,158,11,0.45)'
                                        : '0 6px 20px rgba(139,92,246,0.45)',
                                },
                            }}
                        >
                            {saving ? <CircularProgress size={22} color="inherit" /> : (editingId ? 'حفظ التعديلات' : 'إنشاء الجدول')}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar */}
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    <Alert
                        onClose={() => setSnackbar({ ...snackbar, open: false })}
                        severity={snackbar.severity}
                        sx={{ width: '100%', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </PageTransition>
        </PageContainer>
    );
};

export default ScheduleManagement;
