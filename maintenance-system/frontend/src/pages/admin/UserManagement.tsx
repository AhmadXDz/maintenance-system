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
    Stack,
    Tabs,
    Tab,
    useMediaQuery,
    useTheme,
    Slide,
    Card,
    CardContent,
    InputAdornment,
    Divider,
} from '@mui/material';
import {
    PersonAdd,
    Block,
    CheckCircle,
    ArrowForward,
    Shield,
    Engineering,
    Person,
    AdminPanelSettings,
    Warning,
    Search,
    Delete
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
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
    const navigate = useNavigate();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState<UserFormData>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [tabIndex, setTabIndex] = useState(0); // 0: All, 1: Pending, 2: Active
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
            setUsers(response.data.data);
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

        // Validate all fields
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

        // Prevent creating accounts with protected usernames
        if (
            formData.username === 'admin' ||
            formData.username === 'employee'
        ) {
            setSnackbar({ open: true, message: 'لا يمكن استخدام هذا اسم المستخدم', severity: 'error' });
            return;
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setSnackbar({ open: true, message: 'يرجى تصحيح الأخطاء في النموذج', severity: 'error' });
            return;
        }

        // Prevent creating additional employee accounts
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
        // Tab filter
        if (tabIndex === 1 && !(user.role === 'TECHNICIAN' && !user.isActive)) return false;
        if (tabIndex === 2 && !user.isActive) return false;
        
        // Search filter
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

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                {/* Page Title & Actions */}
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
                            <Typography variant="h4" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #2563EB 30%, #4F46E5 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                إدارة المستخدمين
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                إدارة حسابات الموظفين والفنيين والصلاحيات
                            </Typography>
                        </Box>
                    </Box>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<PersonAdd />}
                            onClick={handleOpenCreate}
                            sx={{ borderRadius: '12px', px: 3, height: 48, boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)' }}
                        >
                            إضافة فني جديد
                        </Button>
                    </Stack>
                </Box>

                {error && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    </motion.div>
                )}

                {/* Stats */}


                 {/* Info Card */}
                 <Stack spacing={4} mb={5}>
                    <Alert severity="warning" sx={{ borderRadius: '16px' }} icon={<Warning />}>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                            ملاحظة مهمة عن نظام الحسابات
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            حسابات المسؤول (admin) والموظفين (employee) محمية ولا يمكن تعديل حالتها. يمكنك إضافة وإدارة حسابات الفنيين فقط.
                        </Typography>
                    </Alert>
                 </Stack>

                {/* Main Content Card */}
                <Paper sx={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 24px rgba(0,0,0,0.02)' }}>
                    {/* Toolbar */}
                    <Box p={3} borderBottom="1px solid" borderColor="divider" display="flex" flexDirection={{ xs: 'column', md: 'row' }} alignItems="center" justifyContent="space-between" gap={3}>
                        <Tabs 
                            value={tabIndex} 
                            onChange={(_, v) => setTabIndex(v)} 
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{
                                '& .MuiTab-root': { fontWeight: 700, borderRadius: 2, px: 2, minHeight: 48, mr: 1 },
                                '& .Mui-selected': { bgcolor: 'primary.main', color: '#ffffff !important' },
                                '& .MuiTabs-indicator': { display: 'none' }
                            }}
                        >
                            <Tab label="الكل" />
                            <Tab 
                                label={
                                    <Box display="flex" alignItems="center" gap={1}>
                                        طلبات الانتظار
                                        {users.filter(u => u.role === 'TECHNICIAN' && !u.isActive).length > 0 && (
                                            <Chip label={formatNumber(users.filter(u => u.role === 'TECHNICIAN' && !u.isActive).length)} size="small" color="error" sx={{ height: 20, minWidth: 20 }} />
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
                                startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                                sx: { borderRadius: '12px', bgcolor: 'background.default', '& fieldset': { border: 'none' } } // Cleaner look
                            }}
                            sx={{ width: { xs: '100%', md: 300 } }}
                        />
                    </Box>

                    {/* Table */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={tabIndex}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {isMobile ? (
                                <Stack spacing={2}>
                                    {loading ? (
                                        <CircularProgress sx={{ mx: 'auto', my: 4 }} />
                                    ) : filteredUsers.length === 0 ? (
                                        <EmptyState 
                                            title="لا يوجد مستخدمين" 
                                            description={searchQuery ? "لم يتم العثور على نتائج للبحث" : "لا يوجد مستخدمين مطابقين لهذه الفئة"} 
                                            icon={<Person sx={{ fontSize: 48, color: 'inherit' }} />} 
                                        />
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <Card key={user.id} sx={{ borderRadius: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                                                <CardContent sx={{ p: 2 }}>
                                                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                                        <Box display="flex" gap={2}>
                                                            <Box 
                                                                sx={{ 
                                                                    width: 48, height: 48, 
                                                                    borderRadius: '14px', 
                                                                    bgcolor: user.role === 'ADMIN' ? 'error.main' : user.role === 'TECHNICIAN' ? 'warning.main' : 'primary.main',
                                                                    color: '#ffffff',
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                                }}
                                                            >
                                                                {user.role === 'ADMIN' ? <AdminPanelSettings /> : user.role === 'TECHNICIAN' ? <Engineering /> : <Person />}
                                                            </Box>
                                                            <Box>
                                                                <Typography variant="subtitle1" fontWeight="800">
                                                                    {user.fullName}
                                                                    {isProtectedAccount(user.username) && (
                                                                        <Shield sx={{ fontSize: 16, color: 'warning.main', ml: 0.5, verticalAlign: 'middle' }} />
                                                                    )}
                                                                </Typography>
                                                                <Typography variant="body2" color="text.secondary">@{user.username}</Typography>
                                                            </Box>
                                                        </Box>
                                                        <Chip 
                                                            label={user.isActive ? 'نشط' : (user.role === 'TECHNICIAN' ? 'بانتظار الموافقة' : 'معطل')} 
                                                            color={user.isActive ? 'success' : (user.role === 'TECHNICIAN' ? 'warning' : 'default')}
                                                            size="small"
                                                            sx={{ fontWeight: 700, borderRadius: '8px', height: 24 }}
                                                        />
                                                    </Box>
                                                    
                                                    <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                                                        <Chip 
                                                            label={roleLabels[user.role] || user.role} 
                                                            size="small"
                                                            variant="outlined"
                                                            color={user.role === 'ADMIN' ? 'error' : user.role === 'TECHNICIAN' ? 'warning' : 'primary'}
                                                            sx={{ borderRadius: '8px' }}
                                                        />
                                                        {user.department && <Chip label={user.department} size="small" variant="outlined" sx={{ borderRadius: '8px' }} />}
                                                        <Chip label={user.email} size="small" variant="outlined" sx={{ borderRadius: '8px' }} />
                                                    </Box>

                                                    <Divider sx={{ my: 1.5 }} />

                                                    <Box display="flex" justifyContent="flex-end" gap={1}>
                                                        {!isProtectedAccount(user.username) && (
                                                            <>
                                                                <Button
                                                                    variant={user.isActive ? "outlined" : "contained"}
                                                                    color={user.isActive ? "error" : "success"}
                                                                    size="small"
                                                                    onClick={() => handleToggleStatus(user)}
                                                                    startIcon={user.isActive ? <Block /> : <CheckCircle />}
                                                                    sx={{ borderRadius: '10px' }}
                                                                >
                                                                    {user.isActive ? 'تعطيل' : 'تفعيل'}
                                                                </Button>
                                                                <IconButton 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setDeleteConfirm({ open: true, user });
                                                                    }}
                                                                    size="small"
                                                                    color="error"
                                                                    sx={{ bgcolor: 'error.lighter', borderRadius: '10px' }}
                                                                >
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </Box>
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
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>المستخدم</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>معلومات الاتصال</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الدور</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>القسم</TableCell>
                                                <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الحالة</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الإجراءات</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                                {loading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                                            <CircularProgress />
                                                        </TableCell>
                                                    </TableRow>
                                                ) : filteredUsers.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={6}>
                                                            <EmptyState 
                                                                title="لا يوجد مستخدمين" 
                                                                description={searchQuery ? "لم يتم العثور على نتائج للبحث" : "لا يوجد مستخدمين مطابقين لهذه الفئة"} 
                                                                icon={<Person sx={{ fontSize: 48, color: 'inherit' }} />} 
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    filteredUsers.map((user) => (
                                                        <TableRow 
                                                            key={user.id} 
                                                            hover
                                                            sx={{ '&:last-child td, &:last-child th': { border: 0 }, transition: '0.2s', cursor: 'pointer' }}
                                                        >
                                                            <TableCell>
                                                                <Stack direction="row" spacing={2} alignItems="center">
                                                                    <Box 
                                                                        sx={{ 
                                                                            width: 40, height: 40, 
                                                                            borderRadius: '12px', 
                                                                            bgcolor: user.role === 'ADMIN' ? 'error.main' : user.role === 'TECHNICIAN' ? 'warning.main' : 'primary.main',
                                                                            color: '#ffffff',
                                                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                                        }}
                                                                    >
                                                                        {user.role === 'ADMIN' ? <AdminPanelSettings fontSize="small" /> : user.role === 'TECHNICIAN' ? <Engineering fontSize="small" /> : <Person fontSize="small" />}
                                                                    </Box>
                                                                    <Box>
                                                                        <Typography variant="subtitle2" fontWeight="700">
                                                                            {user.fullName}
                                                                            {isProtectedAccount(user.username) && (
                                                                                <Tooltip title="حساب أساسي">
                                                                                    <Shield sx={{ fontSize: 14, color: 'warning.main', ml: 0.5, verticalAlign: 'middle' }} />
                                                                                </Tooltip>
                                                                            )}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">@{user.username}</Typography>
                                                                    </Box>
                                                                </Stack>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="body2">{user.email}</Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip 
                                                                   label={roleLabels[user.role] || user.role} 
                                                                   color={user.role === 'ADMIN' ? 'error' : user.role === 'TECHNICIAN' ? 'warning' : 'primary'}
                                                                   size="small"
                                                                   sx={{ fontWeight: 600, borderRadius: '8px' }}
                                                               />
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography variant="body2" color="text.secondary">{user.department || '-'}</Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip 
                                                                    label={user.isActive ? 'نشط' : (user.role === 'TECHNICIAN' ? 'بانتظار الموافقة' : 'معطل')} 
                                                                    color={user.isActive ? 'success' : (user.role === 'TECHNICIAN' ? 'warning' : 'default')}
                                                                    size="small"
                                                                    sx={{ fontWeight: 600, borderRadius: '8px' }}
                                                                />
                                                            </TableCell>
                                                            <TableCell align="center">
                                                                {isProtectedAccount(user.username) ? (
                                                                    <Tooltip title="حساب محمي">
                                                                        <span>
                                                                            <IconButton disabled size="small"><Block fontSize="small" /></IconButton>
                                                                        </span>
                                                                    </Tooltip>
                                                                ) : (
                                                                    <Box display="flex" justifyContent="center">
                                                                        <Tooltip title={user.isActive ? 'تعطيل الحساب' : 'تفعيل الحساب'}>
                                                                            <IconButton 
                                                                                onClick={() => handleToggleStatus(user)}
                                                                                color={user.isActive ? 'error' : 'success'}
                                                                                sx={{ 
                                                                                    bgcolor: user.isActive ? 'error.light' : 'success.light',
                                                                                    color: user.isActive ? 'error.dark' : 'success.dark',
                                                                                    '&:hover': { bgcolor: user.isActive ? 'error.main' : 'success.main', color: 'white' },
                                                                                    borderRadius: '8px'
                                                                                }}
                                                                            >
                                                                                {user.isActive ? <Block fontSize="small" /> : <CheckCircle fontSize="small" />}
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                        
                                                                        <Tooltip title="حذف المستخدم">
                                                                            <IconButton 
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    setDeleteConfirm({ open: true, user });
                                                                                }}
                                                                                sx={{ 
                                                                                    ml: 1,
                                                                                    bgcolor: 'grey.100',
                                                                                    color: 'error.main',
                                                                                    '&:hover': { bgcolor: 'error.main', color: 'white' },
                                                                                    borderRadius: '8px'
                                                                                }}
                                                                            >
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
                        </motion.div>
                    </AnimatePresence>
                </Paper>
            </PageTransition>

            {/* Dialog - إنشاء فني جديد */}
            <Dialog 
                open={openDialog} 
                onClose={() => setOpenDialog(false)} 
                fullWidth 
                maxWidth="sm"
                fullScreen={isMobile}
                TransitionComponent={isMobile ? Slide : undefined}
                TransitionProps={isMobile ? { direction: 'up' } as any : undefined}
                PaperProps={{
                    sx: { borderRadius: isMobile ? 0 : '24px', p: isMobile ? 0 : 1 }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <PersonAdd color="primary" />
                    </Box>
                    إضافة فني جديد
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
                            helperText={errors.username || "يستخدم للدخول للنظام"}
                            InputProps={{ sx: { borderRadius: '12px' } }}
                        />
                         <Stack direction="row" spacing={2}>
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
                        sx={{ borderRadius: '12px', px: 4, py: 1, fontWeight: 'bold', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
                    >
                        {saving ? <CircularProgress size={24} color="inherit" /> : 'إنشاء الحساب'}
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

        {/* Dialog - تأكيد الحذف */}
        <Dialog
            open={deleteConfirm.open}
            onClose={() => !saving && setDeleteConfirm({ open: false, user: null })}
            PaperProps={{ sx: { borderRadius: '20px' } }}
        >
            <DialogTitle sx={{ fontWeight: 800, color: 'error.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning /> تأكيد حذف المستخدم
            </DialogTitle>
            <DialogContent>
                <Typography>
                    هل أنت متأكد من رغبتك في حذف المستخدم <strong>{deleteConfirm.user?.fullName}</strong> (@{deleteConfirm.user?.username}) نهائياً؟
                </Typography>
                <Typography variant="body2" color="error" sx={{ mt: 2, fontWeight: 600 }}>
                    تحذير: هذا الإجراء سيقوم بحذف جميع البيانات المرتبطة بهذا المستخدم ولا يمكن التراجع عنه.
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button 
                    onClick={() => setDeleteConfirm({ open: false, user: null })} 
                    disabled={saving}
                    sx={{ borderRadius: '12px', fontWeight: 'bold' }}
                >
                    إلغاء
                </Button>
                <Button 
                    variant="contained" 
                    color="error" 
                    onClick={handleDeleteUser}
                    disabled={saving}
                    sx={{ borderRadius: '12px', px: 3, fontWeight: 'bold' }}
                >
                    {saving ? <CircularProgress size={24} color="inherit" /> : 'حذف نهائي'}
                </Button>
            </DialogActions>
        </Dialog>
        </PageContainer>
    );
};

export default UserManagement;
