import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    TextField,
    Button,
    Avatar,
    Alert,
    CircularProgress,
    Stack,
    Divider,
} from '@mui/material';
import {
    Person,
    Email,
    Phone,
    Work,
    Save,
    Security,
    ManageAccounts,
    Badge,
    DomainRounded,
    LockReset,
    DriveFileRenameOutline,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import PageContainer from '../components/layout/PageContainer';
import api from '../services/api';
import PageTransition from '../components/common/PageTransition';

const Profile = () => {
    const { user, updateUser } = useAuthStore();
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Name change state
    const [nameValue, setNameValue] = useState(user?.fullName || '');
    const [nameLoading, setNameLoading] = useState(false);
    const [nameMessage, setNameMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleNameChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setNameMessage(null);
        if (!nameValue.trim() || nameValue.trim().length < 2) {
            setNameMessage({ type: 'error', text: 'الاسم يجب أن يكون حرفين على الأقل' });
            return;
        }
        setNameLoading(true);
        try {
            await api.patch('/auth/update-profile', { fullName: nameValue.trim() });
            updateUser({ fullName: nameValue.trim() });
            setNameMessage({ type: 'success', text: 'تم تحديث الاسم بنجاح ✓' });
        } catch (err: unknown) {
            setNameMessage({
                type: 'error',
                text: (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل تحديث الاسم',
            });
        } finally {
            setNameLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setMessage({ type: 'error', text: 'كلمة المرور الجديدة غير متطابقة' });
            return;
        }
        if (passwordForm.newPassword.length < 6) {
            setMessage({ type: 'error', text: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            setMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح ✓' });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: unknown) {
            setMessage({
                type: 'error',
                text: (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل تغيير كلمة المرور',
            });
        } finally {
            setLoading(false);
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'ADMIN':      return 'مسؤول النظام';
            case 'TECHNICIAN': return 'فني صيانة';
            case 'EMPLOYEE':   return 'موظف';
            default:           return role;
        }
    };

    const roleConfig: Record<string, { color: string; bg: string; border: string }> = {
        ADMIN:      { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
        TECHNICIAN: { color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
        EMPLOYEE:   { color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
    };
    const roleCfg = roleConfig[user?.role || ''] || roleConfig.EMPLOYEE;

    // Avatar initials
    const initials = user?.fullName?.trim().split(' ').map(w => w[0]).slice(0, 2).join('') || '؟';
    const avatarBg: Record<string, string> = {
        ADMIN:      'linear-gradient(135deg, #EF4444, #DC2626)',
        TECHNICIAN: 'linear-gradient(135deg, #F59E0B, #D97706)',
        EMPLOYEE:   'linear-gradient(135deg, #3B82F6, #2563EB)',
    };

    // Info rows
    const infoRows = [
        { icon: <Work />,   label: 'الدور الوظيفي',    value: getRoleLabel(user?.role || ''), color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE', always: true },
        { icon: <Badge />,  label: 'اسم المستخدم',     value: `@${user?.username}`,           color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', always: true },
        { icon: <Email />,  label: 'البريد الإلكتروني', value: user?.email || '—',             color: '#10B981', bg: '#F0FDF4', border: '#BBF7D0', always: true },
        { icon: <Phone />,  label: 'رقم الهاتف',       value: user?.phone,                    color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', always: false },
        { icon: <DomainRounded />, label: 'القسم',     value: user?.department,               color: '#0EA5E9', bg: '#F0F9FF', border: '#BAE6FD', always: false },
    ].filter(r => r.always || r.value);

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

                    <Box display="flex" alignItems="center" gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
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
                                الملف الشخصي
                            </Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                عرض معلوماتك الشخصية وتغيير كلمة المرور
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* ═══════════════════════════════════════════════
                    MAIN CONTENT
                ═══════════════════════════════════════════════ */}
                <Grid container spacing={3.5}>

                    {/* ── Left: User Info Card ── */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Paper elevation={0} sx={{
                            borderRadius: '20px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.2s ease',
                            '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
                            borderTop: `3px solid ${roleCfg.color}`,
                        }}>
                            {/* Avatar section */}
                            <Box sx={{
                                p: 4, pb: 3,
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                background: 'linear-gradient(180deg, #FAFBFC 0%, #FFFFFF 100%)',
                                borderBottom: '1px solid #F1F5F9',
                            }}>
                                <Box position="relative" mb={2.5}>
                                    <Avatar sx={{
                                        width: 96, height: 96,
                                        background: avatarBg[user?.role || ''] || avatarBg.EMPLOYEE,
                                        fontFamily: "'Cairo',sans-serif",
                                        fontWeight: 900, fontSize: '2rem',
                                        color: 'white',
                                        boxShadow: `0 8px 24px ${roleCfg.color}40`,
                                        border: '4px solid white',
                                    }}>
                                        {initials}
                                    </Avatar>
                                    {/* Online indicator */}
                                    <Box sx={{
                                        position: 'absolute', bottom: 4, right: 4,
                                        width: 18, height: 18, borderRadius: '50%',
                                        bgcolor: '#22C55E', border: '3px solid white',
                                        boxShadow: '0 2px 6px rgba(34,197,94,0.4)',
                                    }} />
                                </Box>

                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.15rem', color: '#0F172A', mb: 0.25 }}>
                                    {user?.fullName}
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.82rem', color: '#94A3B8', mb: 2 }}>
                                    @{user?.username}
                                </Typography>

                                {/* Role badge */}
                                <Box display="inline-flex" alignItems="center" gap={0.75} sx={{
                                    px: 2, py: 0.6,
                                    bgcolor: roleCfg.bg,
                                    border: `1px solid ${roleCfg.border}`,
                                    borderRadius: '20px',
                                }}>
                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: roleCfg.color }} />
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.8rem', color: roleCfg.color }}>
                                        {getRoleLabel(user?.role || '')}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Info rows */}
                            <Stack spacing={0} divider={<Divider sx={{ borderColor: '#F8FAFC' }} />}>
                                {infoRows.map((row, i) => (
                                    <Box key={i} sx={{
                                        px: 3, py: 2.25,
                                        display: 'flex', alignItems: 'center', gap: 2,
                                        transition: 'bgcolor 0.15s',
                                        '&:hover': { bgcolor: '#FAFBFC' },
                                    }}>
                                        <Box sx={{
                                            width: 38, height: 38, borderRadius: '10px', flexShrink: 0,
                                            bgcolor: row.bg,
                                            border: `1px solid ${row.border}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            '& svg': { fontSize: 18, color: row.color },
                                        }}>
                                            {row.icon}
                                        </Box>
                                        <Box flex={1} minWidth={0}>
                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.73rem', color: '#94A3B8', fontWeight: 600, mb: 0.1 }}>
                                                {row.label}
                                            </Typography>
                                            <Typography sx={{
                                                fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A',
                                                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                            }}>
                                                {row.value}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* ── Right: Change Password ── */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper elevation={0} sx={{
                            borderRadius: '20px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.2s ease',
                            '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
                            borderTop: '3px solid #8B5CF6',
                        }}>
                            {/* Card header */}
                            <Box sx={{
                                px: 3.5, py: 2.5,
                                borderBottom: '1px solid #F1F5F9',
                                bgcolor: '#FAFBFC',
                                display: 'flex', alignItems: 'center', gap: 1.75,
                            }}>
                                <Box sx={{
                                    width: 42, height: 42, borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
                                    flexShrink: 0,
                                }}>
                                    <Security sx={{ color: 'white', fontSize: 22 }} />
                                </Box>
                                <Box>
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                                        الأمان وكلمة المرور
                                    </Typography>
                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', mt: 0.1 }}>
                                        قم بتغيير كلمة المرور الخاصة بك بانتظام للحفاظ على أمان حسابك
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Form */}
                            <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                                {message && (
                                    <Alert
                                        severity={message.type}
                                        sx={{ mb: 3, borderRadius: '12px', border: `1px solid ${message.type === 'success' ? '#BBF7D0' : '#FECACA'}` }}
                                        onClose={() => setMessage(null)}
                                    >
                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.88rem' }}>
                                            {message.text}
                                        </Typography>
                                    </Alert>
                                )}

                                <form onSubmit={handlePasswordChange}>
                                    <Stack spacing={3}>
                                        {/* Current password */}
                                        <Box>
                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontSize: '0.82rem', fontWeight: 700, color: '#475569', mb: 1 }}>
                                                كلمة المرور الحالية *
                                            </Typography>
                                            <TextField
                                                fullWidth
                                                name="currentPassword"
                                                type="password"
                                                value={passwordForm.currentPassword}
                                                onChange={handleChange}
                                                required
                                                placeholder="أدخل كلمة المرور الحالية"
                                                InputProps={{ sx: { borderRadius: '12px', bgcolor: '#FAFBFC' } }}
                                            />
                                        </Box>

                                        <Divider sx={{ borderColor: '#F1F5F9' }}>
                                            <Box display="flex" alignItems="center" gap={0.75} sx={{
                                                px: 1.5, py: 0.4,
                                                bgcolor: '#F5F3FF', border: '1px solid #DDD6FE',
                                                borderRadius: '20px',
                                            }}>
                                                <LockReset sx={{ fontSize: 14, color: '#8B5CF6' }} />
                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: '#8B5CF6', fontWeight: 600 }}>
                                                    كلمة المرور الجديدة
                                                </Typography>
                                            </Box>
                                        </Divider>

                                        {/* New passwords row */}
                                        <Grid container spacing={2.5}>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontSize: '0.82rem', fontWeight: 700, color: '#475569', mb: 1 }}>
                                                    كلمة المرور الجديدة *
                                                </Typography>
                                                <TextField
                                                    fullWidth
                                                    name="newPassword"
                                                    type="password"
                                                    value={passwordForm.newPassword}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="6 أحرف على الأقل"
                                                    InputProps={{ sx: { borderRadius: '12px', bgcolor: '#FAFBFC' } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontSize: '0.82rem', fontWeight: 700, color: '#475569', mb: 1 }}>
                                                    تأكيد كلمة المرور *
                                                </Typography>
                                                <TextField
                                                    fullWidth
                                                    name="confirmPassword"
                                                    type="password"
                                                    value={passwordForm.confirmPassword}
                                                    onChange={handleChange}
                                                    required
                                                    placeholder="أعد إدخال كلمة المرور الجديدة"
                                                    InputProps={{ sx: { borderRadius: '12px', bgcolor: '#FAFBFC' } }}
                                                />
                                            </Grid>
                                        </Grid>

                                        {/* Security tip */}
                                        <Box sx={{
                                            p: 2.5, borderRadius: '14px',
                                            bgcolor: '#F5F3FF', border: '1px solid #DDD6FE',
                                        }}>
                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.82rem', color: '#7C3AED', lineHeight: 1.8 }}>
                                                💡 <strong>نصائح لكلمة مرور قوية:</strong> استخدم 8 أحرف على الأقل تشمل أحرفاً كبيرة وصغيرة وأرقاماً ورموزاً خاصة.
                                            </Typography>
                                        </Box>

                                        {/* Submit */}
                                        <Box display="flex" justifyContent="flex-end">
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                size="large"
                                                startIcon={loading ? undefined : <Save />}
                                                disabled={loading}
                                                sx={{
                                                    borderRadius: '12px',
                                                    px: 4.5, py: 1.25,
                                                    fontWeight: 700,
                                                    fontFamily: "'Cairo',sans-serif",
                                                    fontSize: '0.95rem',
                                                    background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                                                    boxShadow: '0 4px 14px rgba(139,92,246,0.35)',
                                                    '&:hover': { boxShadow: '0 6px 20px rgba(139,92,246,0.45)' },
                                                    '&.Mui-disabled': { opacity: 0.6 },
                                                }}
                                            >
                                                {loading ? <CircularProgress size={22} color="inherit" /> : 'حفظ التغييرات'}
                                            </Button>
                                        </Box>
                                    </Stack>
                                </form>
                            </Box>
                        </Paper>

                        {/* ── Change Name Card ── */}
                        <Paper elevation={0} sx={{
                            mt: 3,
                            mb: 3,
                            borderRadius: '20px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.2s ease',
                            '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
                            borderTop: '3px solid #0EA5E9',
                        }}>
                            <Box sx={{
                                px: 3.5, py: 2.5,
                                borderBottom: '1px solid #F1F5F9',
                                bgcolor: '#FAFBFC',
                                display: 'flex', alignItems: 'center', gap: 1.75,
                            }}>
                                <Box sx={{
                                    width: 42, height: 42, borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 4px 12px rgba(14,165,233,0.3)',
                                    flexShrink: 0,
                                }}>
                                    <DriveFileRenameOutline sx={{ color: 'white', fontSize: 22 }} />
                                </Box>
                                <Box>
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                                        تعديل الاسم الشخصي
                                    </Typography>
                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', mt: 0.1 }}>
                                        سيظهر هذا الاسم في الطلبات والتقارير التي تشارك فيها
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                                {nameMessage && (
                                    <Alert
                                        severity={nameMessage.type}
                                        sx={{ mb: 3, borderRadius: '12px', border: `1px solid ${nameMessage.type === 'success' ? '#BBF7D0' : '#FECACA'}` }}
                                        onClose={() => setNameMessage(null)}
                                    >
                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.88rem' }}>
                                            {nameMessage.text}
                                        </Typography>
                                    </Alert>
                                )}

                                <form onSubmit={handleNameChange}>
                                    <Stack spacing={3}>
                                        <Box>
                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontSize: '0.82rem', fontWeight: 700, color: '#475569', mb: 1 }}>
                                                الاسم الكامل الجديد *
                                            </Typography>
                                            <TextField
                                                fullWidth
                                                value={nameValue}
                                                onChange={(e) => setNameValue(e.target.value)}
                                                required
                                                placeholder="أدخل اسمك الكامل"
                                                InputProps={{ sx: { borderRadius: '12px', bgcolor: '#FAFBFC' } }}
                                            />
                                        </Box>
                                        <Box display="flex" justifyContent="flex-end">
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                disabled={nameLoading}
                                                sx={{
                                                    borderRadius: '12px',
                                                    px: 4.5, py: 1.1,
                                                    fontWeight: 700,
                                                    fontFamily: "'Cairo',sans-serif",
                                                    fontSize: '0.9rem',
                                                    background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                                                    boxShadow: '0 4px 14px rgba(14,165,233,0.3)',
                                                    '&:hover': { boxShadow: '0 6px 20px rgba(14,165,233,0.4)' },
                                                }}
                                            >
                                                {nameLoading ? <CircularProgress size={20} color="inherit" /> : 'تحديث الاسم'}
                                            </Button>
                                        </Box>
                                    </Stack>
                                </form>
                            </Box>
                        </Paper>

                        {/* ── Account info card ── */}
                        <Paper elevation={0} sx={{
                            mt: 3,
                            borderRadius: '20px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
                            overflow: 'hidden',
                            borderTop: '3px solid #10B981',
                        }}>
                            <Box sx={{
                                px: 3.5, py: 2.5,
                                borderBottom: '1px solid #F1F5F9',
                                bgcolor: '#FAFBFC',
                                display: 'flex', alignItems: 'center', gap: 1.75,
                            }}>
                                <Box sx={{
                                    width: 42, height: 42, borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #10B981, #059669)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
                                    flexShrink: 0,
                                }}>
                                    <Person sx={{ color: 'white', fontSize: 22 }} />
                                </Box>
                                <Box>
                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                                        معلومات الحساب
                                    </Typography>
                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', mt: 0.1 }}>
                                        بيانات حسابك في النظام
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                                <Grid container spacing={2.5}>
                                    {[
                                        { label: 'الاسم الكامل', value: user?.fullName || '—' },
                                        { label: 'اسم المستخدم', value: `@${user?.username || ''}` },
                                        { label: 'البريد الإلكتروني', value: user?.email || '—' },
                                        { label: 'الدور الوظيفي', value: getRoleLabel(user?.role || '') },
                                    ].map((item) => (
                                        <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                                            <Box sx={{
                                                p: 2.25, borderRadius: '12px',
                                                bgcolor: '#F8FAFC', border: '1px solid #F1F5F9',
                                            }}>
                                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', fontWeight: 600, mb: 0.4 }}>
                                                    {item.label}
                                                </Typography>
                                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                                    {item.value}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        </Paper>
                    </Grid>

                </Grid>
            </PageTransition>
        </PageContainer>
    );
};

export default Profile;
