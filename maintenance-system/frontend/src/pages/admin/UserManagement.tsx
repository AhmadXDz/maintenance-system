import { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Alert,
    CircularProgress,
    Snackbar,
    Tooltip,
    Typography,
    Stack,
    Tabs,
    Tab,
    InputAdornment,
    Grid,
    Avatar
} from '@mui/material';
import {
    PersonAdd,
    Block,
    CheckCircle,
    Shield,
    Engineering,
    Person,
    People,
    AdminPanelSettings,
    Warning,
    Search,
    Delete,
    PersonOff,
    HowToReg,
    ManageAccounts,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

import PageContainer from '../../components/layout/PageContainer';
import { validatePassword, validateUsername } from '../../utils/validationUtils';
import EmptyState from '../../components/common/EmptyState';
import PageTransition from '../../components/common/PageTransition';
import { formatNumber } from '../../utils/formatUtils';

interface User {
    id: string;
    username: string;
    fullName: string;
    email: string;
    role: string;
    department: string;
    isActive: boolean;
}

interface UserFormData {
    username: string;
    email: string;
    password: string;
    fullName: string;
    role: string;
    department: string;
    phone: string;
    confirmPassword?: string;
}

const emptyForm: UserFormData = {
    username: '',
    email: '',
    password: '',
    fullName: '',
    role: 'TECHNICIAN',
    department: '',
    phone: '',
    confirmPassword: '',
};

const roleLabels: Record<string, string> = {
    ADMIN: 'مسؤول',
    TECHNICIAN: 'فني',
    EMPLOYEE: 'موظف',
};

// الحسابات الأساسية التي لا يمكن حذفها أو تعطيلها
const PROTECTED_USERNAMES = ['admin', 'employee'];

const UserManagement = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState<UserFormData>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [tabIndex, setTabIndex] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
        open: false,
        message: '',
        severity: 'info',
    });
    const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; user: User | null }>({
        open: false,
        user: null,
    });

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/auth/users');
            setUsers(response.data.users || []);
        } catch {
            setError('فشل في تحميل قائمة المستخدمين');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const isProtectedAccount = (username: string) => {
        return PROTECTED_USERNAMES.includes(username.toLowerCase());
    };

    const handleToggleStatus = async (user: User) => {
        if (isProtectedAccount(user.username)) {
            setError('لا يمكن تعطيل الحسابات الأساسية (المسؤول أو الموظفين)');
            return;
        }

        try {
            await api.patch(`/auth/users/${user.id}/toggle-status`);
            setSnackbar({
                open: true,
                message: user.isActive ? 'تم تعطيل الحساب بنجاح' : 'تم تفعيل الحساب بنجاح',
                severity: 'success'
            });
            fetchUsers();
        } catch {
            setSnackbar({
                open: true,
                message: 'فشل في تحديث حالة المستخدم',
                severity: 'error'
            });
        }
    };

    const handleDeleteUser = async () => {
        if (!deleteConfirm.user) return;

        try {
            setSaving(true);
            await api.delete(`/auth/users/${deleteConfirm.user.id}`);
            setSnackbar({
                open: true,
                message: 'تم حذف المستخدم بنجاح',
                severity: 'success'
            });
            setDeleteConfirm({ open: false, user: null });
            fetchUsers();
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } } };
            setSnackbar({
                open: true,
                message: error.response?.data?.message || 'فشل في حذف المستخدم',
                severity: 'error'
            });
        } finally {
            setSaving(false);
        }
    };

    const handleOpenCreate = () => {
        setFormData(emptyForm);
        setErrors({});
        setOpenDialog(true);
    };

    const handleChange = (field: keyof UserFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        setErrors(prev => ({ ...prev, [field]: '' }));
    };

    const handleSave = async () => {
        setErrors({});
        const newErrors: Record<string, string> = {};

        const usernameValidation = validateUsername(formData.username);
        if (!usernameValidation.valid) {
            newErrors.username = usernameValidation.message || 'اسم المستخدم غير صحيح';
        }

        if (!formData.fullName || formData.fullName.trim().length < 3) {
            newErrors.fullName = 'الاسم الكامل يجب أن يكون 3 أحرف على الأقل';
        }

        const passwordValidation = validatePassword(formData.password);
        if (!passwordValidation.valid) {
            newErrors.password = passwordValidation.message || 'كلمة المرور غير صحيحة';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'كلمة المرور وتأكيدها غير متطابقين';
        }

        if (formData.username === 'admin' || formData.username === 'employee') {
            setSnackbar({ open: true, message: 'لا يمكن استخدام هذا اسم المستخدم', severity: 'error' });
            return;
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setSnackbar({ open: true, message: 'يرجى تصحيح الأخطاء في النموذج', severity: 'error' });
            return;
        }

        if (formData.role === 'EMPLOYEE') {
            setSnackbar({ open: true, message: 'يوجد بالفعل حساب موحد للموظفين. يمكنك إنشاء حسابات فنيين فقط.', severity: 'error' });
            return;
        }

        try {
            setSaving(true);
            await api.post('/auth/users', formData);
            setSnackbar({ open: true, message: 'تم إنشاء المستخدم بنجاح', severity: 'success' });
            setOpenDialog(false);
            setFormData(emptyForm);
            fetchUsers();
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } } };
            setSnackbar({ open: true, message: error.response?.data?.message || 'فشل في إنشاء المستخدم', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const filteredUsers = users.filter(user => {
        if (tabIndex === 1 && !(user.role === 'TECHNICIAN' && !user.isActive)) return false;
        if (tabIndex === 2 && !user.isActive) return false;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                user.fullName.toLowerCase().includes(query) ||
                user.username.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query)
            );
        }
        return true;
    });

    // ── Derived stats ──────────────────────────────────────────
    const totalUsers       = users.length;
    const activeUsers      = users.filter(u => u.isActive).length;
    const pendingTechs     = users.filter(u => u.role === 'TECHNICIAN' && !u.isActive).length;
    const totalTechnicians = users.filter(u => u.role === 'TECHNICIAN').length;

    const statItems = [
        { label: 'إجمالي المستخدمين',   value: totalUsers,       color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <People /> },
        { label: 'مستخدمون نشطون',       value: activeUsers,      color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0', icon: <HowToReg /> },
        { label: 'بانتظار الموافقة',     value: pendingTechs,     color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', icon: <PersonOff />, pulse: pendingTechs > 0 },
        { label: 'إجمالي الفنيين',       value: totalTechnicians, color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE', icon: <Engineering /> },
    ];

    // Avatar initials helper
    const getInitials = (name: string) =>
        name?.trim().split(' ').map(w => w[0]).slice(0, 2).join('') || '؟';

    const roleAvatarBg: Record<string, string> = {
        ADMIN:      'linear-gradient(135deg, #EF4444, #DC2626)',
        TECHNICIAN: 'linear-gradient(135deg, #F59E0B, #D97706)',
        EMPLOYEE:   'linear-gradient(135deg, #3B82F6, #2563EB)',
    };

    return (
        <PageContainer maxWidth="lg">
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
                        { top: -50, right: -50, size: 220, opacity: 0.07 },
                        { bottom: -70, left: 60,  size: 300, opacity: 0.05 },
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
                                <ManageAccounts sx={{ color: 'white', fontSize: 28 }} />
                            </Box>
                            <Box>
                                <Typography sx={{
                                    fontFamily: "'Cairo',sans-serif", fontWeight: 900,
                                    fontSize: { xs: '1.35rem', sm: '1.7rem' },
                                    color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em',
                                }}>
                                    إدارة المستخدمين
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                    إدارة حسابات الموظفين والفنيين والصلاحيات
                                </Typography>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<PersonAdd />}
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
                            إضافة فني جديد
                        </Button>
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
                                        animation: 'cmms-pulse 1.6s infinite',
                                        '@keyframes cmms-pulse': {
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
                    WARNING NOTICE
                ═══════════════════════════════════════════════ */}
                <Alert
                    severity="warning"
                    icon={<Warning />}
                    sx={{ borderRadius: '14px', mb: 3.5, border: '1px solid #FDE68A' }}
                >
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ fontFamily: "'Cairo',sans-serif" }}>
                        ملاحظة مهمة عن نظام الحسابات
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9, fontFamily: "'Tajawal',sans-serif" }}>
                        حسابات المسؤول (admin) والموظفين (employee) محمية ولا يمكن تعديل حالتها. يمكنك إضافة وإدارة حسابات الفنيين فقط.
                    </Typography>
                </Alert>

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
                    borderTop: '3px solid #3B82F6',
                }}>
                    {/* Toolbar */}
                    <Box sx={{
                        px: 3, py: 2.25,
                        borderBottom: '1px solid #F1F5F9',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        bgcolor: '#FAFBFC',
                        flexDirection: { xs: 'column', md: 'row' },
                        gap: 2,
                    }}>
                        <Tabs
                            value={tabIndex}
                            onChange={(_, v) => setTabIndex(v)}
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{
                                '& .MuiTab-root': {
                                    fontFamily: "'Cairo',sans-serif",
                                    fontWeight: 700,
                                    borderRadius: '8px',
                                    px: 2, minHeight: 44, mr: 0.5,
                                    fontSize: '0.85rem',
                                    color: '#64748B',
                                },
                                '& .Mui-selected': { bgcolor: '#EFF6FF', color: '#3B82F6 !important' },
                                '& .MuiTabs-indicator': { display: 'none' },
                            }}
                        >
                            <Tab label="الكل" />
                            <Tab
                                label={
                                    <Box display="flex" alignItems="center" gap={1}>
                                        بانتظار الموافقة
                                        {pendingTechs > 0 && (
                                            <Chip
                                                label={formatNumber(pendingTechs)}
                                                size="small"
                                                sx={{
                                                    height: 20, minWidth: 20,
                                                    bgcolor: '#FEF2F2', color: '#EF4444',
                                                    border: '1px solid #FECACA',
                                                    fontWeight: 800, fontSize: '0.7rem',
                                                }}
                                            />
                                        )}
                                    </Box>
                                }
                            />
                            <Tab label="المستخدمون النشطون" />
                        </Tabs>

                        <TextField
                            placeholder="بحث عن مستخدم..."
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
                            sx={{ width: { xs: '100%', md: 280 } }}
                        />
                    </Box>

                    {/* Table */}
                    <AnimatePresence mode="wait">
                            {loading ? (
                                <Box p={8} textAlign="center">
                                    <CircularProgress size={36} thickness={3} sx={{ color: '#3B82F6' }} />
                                </Box>
                            ) : filteredUsers.length === 0 ? (
                                <Box p={4}>
                                    <EmptyState
                                        title="لا يوجد مستخدمين"
                                        description={searchQuery ? 'لم يتم العثور على نتائج للبحث' : 'لا يوجد مستخدمين مطابقين لهذه الفئة'}
                                        icon={<Person sx={{ fontSize: 48, color: 'inherit' }} />}
                                    />
                                </Box>
                            ) : (
                                <>
                                    {/* ── Mobile cards: xs / sm ── */}
                                    <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5, p: 2 }}>
                                        {filteredUsers.map((user, idx) => {
                                            const isPending = user.role === 'TECHNICIAN' && !user.isActive;
                                            const statusLabel = user.isActive ? 'نشط' : (isPending ? 'بانتظار الموافقة' : 'معطّل');
                                            const statusColor = user.isActive ? '#22C55E' : (isPending ? '#F59E0B' : '#94A3B8');
                                            const statusBg = user.isActive ? '#F0FDF4' : (isPending ? '#FFFBEB' : '#F8FAFC');
                                            const statusBorder = user.isActive ? '#BBF7D0' : (isPending ? '#FDE68A' : '#E2E8F0');

                                            const roleCfg: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
                                                ADMIN: { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', icon: <AdminPanelSettings sx={{ fontSize: 13 }} /> },
                                                TECHNICIAN: { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', icon: <Engineering sx={{ fontSize: 13 }} /> },
                                                EMPLOYEE: { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <Person sx={{ fontSize: 13 }} /> },
                                            };
                                            const cfg = roleCfg[user.role] || roleCfg.EMPLOYEE;

                                            return (
                                                <motion.div key={user.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}>
                                                    <Paper sx={{
                                                        p: 2, borderRadius: '16px', border: '1px solid #E2E8F0', bgcolor: 'white',
                                                        transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
                                                        '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.06)' },
                                                        opacity: user.isActive || isPending ? 1 : 0.7,
                                                    }}>
                                                        <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
                                                            <Box display="flex" gap={1.5}>
                                                                <Avatar sx={{
                                                                    width: 44, height: 44,
                                                                    background: roleAvatarBg[user.role] || roleAvatarBg.EMPLOYEE,
                                                                    fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.9rem',
                                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)', flexShrink: 0
                                                                }}>
                                                                    {getInitials(user.fullName)}
                                                                </Avatar>
                                                                <Box>
                                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                        {user.fullName}
                                                                        {isProtectedAccount(user.username) && <Shield sx={{ fontSize: 13, color: '#F59E0B' }} />}
                                                                    </Typography>
                                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#94A3B8' }}>
                                                                        @{user.username}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>
                                                            <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1, py: 0.3, bgcolor: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: '6px' }}>
                                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.7rem', color: cfg.color }}>
                                                                    {roleLabels[user.role] || user.role}
                                                                </Typography>
                                                            </Box>
                                                        </Box>

                                                        <Stack spacing={0.8} mb={2}>
                                                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#94A3B8' }}>البريد:</Typography>
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#334155', fontWeight: 500 }}>{user.email || '-'}</Typography>
                                                            </Box>
                                                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.72rem', color: '#94A3B8' }}>القسم:</Typography>
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#64748B' }}>{user.department || '—'}</Typography>
                                                            </Box>
                                                        </Stack>

                                                        <Box display="flex" alignItems="center" justifyContent="space-between" pt={1.5} sx={{ borderTop: '1px dashed #E2E8F0' }}>
                                                            <Box display="inline-flex" alignItems="center" gap={0.6} sx={{ px: 1, py: 0.3, bgcolor: statusBg, border: `1px solid ${statusBorder}`, borderRadius: '6px' }}>
                                                                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: statusColor }} />
                                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontWeight: 700, fontSize: '0.72rem', color: statusColor }}>
                                                                    {statusLabel}
                                                                </Typography>
                                                            </Box>

                                                            <Box display="flex" gap={1}>
                                                                {!isProtectedAccount(user.username) && (
                                                                    <>
                                                                        <IconButton
                                                                            onClick={() => handleToggleStatus(user)}
                                                                            size="small"
                                                                            sx={{
                                                                                bgcolor: user.isActive ? '#FEF2F2' : '#F0FDF4',
                                                                                color: user.isActive ? '#EF4444' : '#22C55E',
                                                                                border: `1px solid ${user.isActive ? '#FECACA' : '#BBF7D0'}`,
                                                                                borderRadius: '8px',
                                                                            }}
                                                                        >
                                                                            {user.isActive ? <Block fontSize="small" /> : <CheckCircle fontSize="small" />}
                                                                        </IconButton>
                                                                        <IconButton
                                                                            onClick={() => setDeleteConfirm({ open: true, user })}
                                                                            size="small"
                                                                            sx={{ bgcolor: '#F8FAFC', color: '#94A3B8', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                                                                        >
                                                                            <Delete fontSize="small" />
                                                                        </IconButton>
                                                                    </>
                                                                )}
                                                            </Box>
                                                        </Box>
                                                    </Paper>
                                                </motion.div>
                                            );
                                        })}
                                    </Box>

                                    {/* ── Desktop table: md+ ── */}
                                    <TableContainer sx={{ maxHeight: 560, display: { xs: 'none', md: 'block' } }}>
                                        <Table stickyHeader>
                                            <TableHead>
                                                <TableRow>
                                                    {['المستخدم', 'البريد الإلكتروني', 'الدور', 'القسم', 'الحالة', 'الإجراءات'].map((h, i) => (
                                                        <TableCell
                                                            key={h}
                                                            align={i === 5 ? 'center' : 'inherit'}
                                                            sx={{
                                                                fontFamily: "'Cairo',sans-serif",
                                                                fontWeight: 700,
                                                                fontSize: '0.82rem',
                                                                color: '#64748B',
                                                                bgcolor: '#F8FAFC',
                                                                borderBottom: '1px solid #F1F5F9',
                                                                py: 1.75,
                                                            }}
                                                        >
                                                            {h}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {filteredUsers.map((user, idx) => (
                                                    <motion.tr
                                                        key={user.id}
                                                        initial={{ opacity: 0, y: 6 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: idx * 0.03, duration: 0.2 }}
                                                        style={{ display: 'table-row' }}
                                                    >
                                                        <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            <Stack direction="row" spacing={1.75} alignItems="center">
                                                                <Avatar sx={{
                                                                    width: 40, height: 40,
                                                                    background: roleAvatarBg[user.role] || roleAvatarBg.EMPLOYEE,
                                                                    fontFamily: "'Cairo',sans-serif",
                                                                    fontWeight: 800, fontSize: '0.82rem',
                                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)', flexShrink: 0,
                                                                }}>
                                                                    {getInitials(user.fullName)}
                                                                </Avatar>
                                                                <Box>
                                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                                                                        {user.fullName}
                                                                        {isProtectedAccount(user.username) && (
                                                                            <Tooltip title="حساب أساسي محمي">
                                                                                <Shield sx={{ fontSize: 13, color: '#F59E0B', ml: 0.5, verticalAlign: 'middle' }} />
                                                                            </Tooltip>
                                                                        )}
                                                                    </Typography>
                                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8' }}>
                                                                        @{user.username}
                                                                    </Typography>
                                                                </Box>
                                                            </Stack>
                                                        </TableCell>
                                                        <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#334155' }}>
                                                                {user.email || '-'}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            {(() => {
                                                                const roleConfig: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
                                                                    ADMIN: { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', icon: <AdminPanelSettings sx={{ fontSize: 13 }} /> },
                                                                    TECHNICIAN: { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', icon: <Engineering sx={{ fontSize: 13 }} /> },
                                                                    EMPLOYEE: { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <Person sx={{ fontSize: 13 }} /> },
                                                                };
                                                                const cfg = roleConfig[user.role] || roleConfig.EMPLOYEE;
                                                                return (
                                                                    <Box display="inline-flex" alignItems="center" gap={0.6} sx={{
                                                                        px: 1.25, py: 0.45, bgcolor: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: '8px', color: cfg.color,
                                                                    }}>
                                                                        {cfg.icon}
                                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.78rem', color: cfg.color }}>
                                                                            {roleLabels[user.role] || user.role}
                                                                        </Typography>
                                                                    </Box>
                                                                );
                                                            })()}
                                                        </TableCell>
                                                        <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#64748B' }}>
                                                                {user.department || '—'}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            {(() => {
                                                                const isPending = user.role === 'TECHNICIAN' && !user.isActive;
                                                                const label = user.isActive ? 'نشط' : (isPending ? 'بانتظار الموافقة' : 'معطّل');
                                                                const color = user.isActive ? '#22C55E' : (isPending ? '#F59E0B' : '#94A3B8');
                                                                const bg = user.isActive ? '#F0FDF4' : (isPending ? '#FFFBEB' : '#F8FAFC');
                                                                const border = user.isActive ? '#BBF7D0' : (isPending ? '#FDE68A' : '#E2E8F0');
                                                                return (
                                                                    <Box display="inline-flex" alignItems="center" gap={0.6} sx={{
                                                                        px: 1.25, py: 0.45, bgcolor: bg, border: `1px solid ${border}`, borderRadius: '8px',
                                                                    }}>
                                                                        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
                                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontWeight: 700, fontSize: '0.78rem', color }}>
                                                                            {label}
                                                                        </Typography>
                                                                    </Box>
                                                                );
                                                            })()}
                                                        </TableCell>
                                                        <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            {isProtectedAccount(user.username) ? (
                                                                <Tooltip title="حساب محمي — لا يمكن التعديل">
                                                                    <span>
                                                                        <IconButton disabled size="small" sx={{ bgcolor: '#F8FAFC', borderRadius: '8px' }}>
                                                                            <Shield fontSize="small" sx={{ color: '#CBD5E1' }} />
                                                                        </IconButton>
                                                                    </span>
                                                                </Tooltip>
                                                            ) : (
                                                                <Box display="flex" justifyContent="center" gap={1}>
                                                                    <Tooltip title={user.isActive ? 'تعطيل الحساب' : 'تفعيل الحساب'}>
                                                                        <IconButton
                                                                            onClick={() => handleToggleStatus(user)}
                                                                            size="small"
                                                                            sx={{
                                                                                bgcolor: user.isActive ? '#FEF2F2' : '#F0FDF4',
                                                                                color: user.isActive ? '#EF4444' : '#22C55E',
                                                                                border: `1px solid ${user.isActive ? '#FECACA' : '#BBF7D0'}`,
                                                                                borderRadius: '8px',
                                                                                '&:hover': { bgcolor: user.isActive ? '#EF4444' : '#22C55E', color: 'white' }
                                                                            }}
                                                                        >
                                                                            {user.isActive ? <Block fontSize="small" /> : <CheckCircle fontSize="small" />}
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                    <Tooltip title="حذف المستخدم">
                                                                        <IconButton
                                                                            onClick={() => setDeleteConfirm({ open: true, user })}
                                                                            size="small"
                                                                            sx={{
                                                                                bgcolor: '#F8FAFC', color: '#94A3B8', border: '1px solid #E2E8F0', borderRadius: '8px',
                                                                                '&:hover': { bgcolor: '#EF4444', color: 'white' }
                                                                            }}
                                                                        >
                                                                            <Delete fontSize="small" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                </Box>
                                                            )}
                                                        </TableCell>
                                                    </motion.tr>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </>
                            )}
                    </AnimatePresence>
                </Paper>
            </PageTransition>

            {/* ═══════════════════════════════════════════════
                DIALOG — إنشاء فني جديد
            ═══════════════════════════════════════════════ */}
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                fullWidth
                maxWidth="sm"
                PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
            >
                <DialogTitle sx={{ fontWeight: 800, fontSize: '1.4rem', pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                        width: 42, height: 42, borderRadius: '12px',
                        background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
                    }}>
                        <PersonAdd sx={{ color: 'white', fontSize: 22 }} />
                    </Box>
                    <Box>
                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.1rem', color: '#0F172A' }}>
                            إضافة فني جديد
                        </Typography>
                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#94A3B8', fontWeight: 500 }}>
                            أدخل بيانات الفني لإنشاء الحساب
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            fullWidth
                            label="الاسم الكامل *"
                            value={formData.fullName}
                            onChange={handleChange('fullName')}
                            error={!!errors.fullName}
                            helperText={errors.fullName}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                        <TextField
                            fullWidth
                            label="اسم المستخدم *"
                            value={formData.username}
                            onChange={handleChange('username')}
                            error={!!errors.username}
                            helperText={errors.username || 'يستخدم للدخول للنظام'}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <TextField
                                fullWidth
                                label="كلمة المرور *"
                                type="password"
                                value={formData.password}
                                onChange={handleChange('password')}
                                error={!!errors.password}
                                helperText={errors.password}
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth
                                label="تأكيد كلمة المرور *"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={handleChange('confirmPassword')}
                                error={!!errors.confirmPassword}
                                helperText={errors.confirmPassword}
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                        </Stack>

                        <TextField
                            select
                            fullWidth
                            label="الدور"
                            value={formData.role}
                            onChange={handleChange('role')}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        >
                            <MenuItem value="TECHNICIAN">فني صيانة</MenuItem>
                            <MenuItem value="ADMIN">مسؤول نظام</MenuItem>
                        </TextField>

                        <TextField
                            fullWidth
                            label="رقم الهاتف"
                            value={formData.phone}
                            onChange={handleChange('phone')}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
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
                            background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                            boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
                            '&:hover': { boxShadow: '0 6px 20px rgba(59,130,246,0.45)' },
                        }}
                    >
                        {saving ? <CircularProgress size={22} color="inherit" /> : 'إنشاء الحساب'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ═══════════════════════════════════════════════
                DIALOG — تأكيد الحذف
            ═══════════════════════════════════════════════ */}
            <Dialog
                open={deleteConfirm.open}
                onClose={() => !saving && setDeleteConfirm({ open: false, user: null })}
                PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                    <Box sx={{
                        width: 42, height: 42, borderRadius: '12px',
                        background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
                        flexShrink: 0,
                    }}>
                        <Warning sx={{ color: 'white', fontSize: 22 }} />
                    </Box>
                    <Box>
                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.05rem', color: '#0F172A' }}>
                            تأكيد حذف المستخدم
                        </Typography>
                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.77rem', color: '#94A3B8' }}>
                            هذا الإجراء لا يمكن التراجع عنه
                        </Typography>
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ p: 2, bgcolor: '#FEF2F2', borderRadius: '12px', border: '1px solid #FECACA' }}>
                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.9rem', color: '#334155' }}>
                            هل أنت متأكد من رغبتك في حذف المستخدم{' '}
                            <Box component="span" sx={{ fontWeight: 700, color: '#EF4444' }}>
                                {deleteConfirm.user?.fullName}
                            </Box>
                            {' '}(@{deleteConfirm.user?.username}) نهائياً؟
                        </Typography>
                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: '#EF4444', mt: 1.5, fontWeight: 600 }}>
                            ⚠️ سيتم حذف جميع البيانات المرتبطة بهذا المستخدم.
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 1 }}>
                    <Button
                        onClick={() => setDeleteConfirm({ open: false, user: null })}
                        disabled={saving}
                        sx={{ borderRadius: '12px', fontWeight: 'bold', fontFamily: "'Cairo',sans-serif", color: '#64748B' }}
                    >
                        إلغاء
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleDeleteUser}
                        disabled={saving}
                        sx={{
                            borderRadius: '12px', px: 3, py: 1.1,
                            fontWeight: 700,
                            fontFamily: "'Cairo',sans-serif",
                            background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                            boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
                        }}
                    >
                        {saving ? <CircularProgress size={22} color="inherit" /> : 'حذف نهائي'}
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
        </PageContainer>
    );
};

export default UserManagement;
