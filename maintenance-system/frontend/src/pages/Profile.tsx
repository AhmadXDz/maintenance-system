import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    TextField,
    Button,
    Avatar,
    Divider,
    Alert,
    CircularProgress,
    Stack,
    IconButton
} from '@mui/material';
import {
    Person,
    Email,
    Phone,
    Work,
    Save,
    Security,
    ArrowForward
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import PageContainer from '../components/layout/PageContainer';
import api from '../services/api';
import PageTransition from '../components/common/PageTransition';

const Profile = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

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
                newPassword: passwordForm.newPassword
            });
            setMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح' });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: unknown) {
            setMessage({ 
                type: 'error', 
                text: (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل تغيير كلمة المرور' 
            });
        } finally {
            setLoading(false);
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'ADMIN': return 'مسؤول النظام';
            case 'TECHNICIAN': return 'فني صيانة';
            case 'EMPLOYEE': return 'موظف';
            default: return role;
        }
    };
    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
            <Box display="flex" alignItems="center" gap={2} mb={4}>
                <IconButton 
                    onClick={() => navigate('/')} 
                    sx={{ 
                        bgcolor: 'white', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        '&:hover': { bgcolor: 'grey.50' } 
                    }}
                >
                    <ArrowForward />
                </IconButton>
                <Typography variant="h4" fontWeight="800" sx={{ mb: 0 }}>
                    الملف الشخصي
                </Typography>
            </Box>

            <Grid container spacing={4}>
                {/* User Info Card */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 4, borderRadius: '24px', textAlign: 'center', boxShadow: '0 4px 20px rgba(5, 150, 105, 0.08)' }}>
                        <Box position="relative" display="inline-block" mb={2}>
                            <Avatar 
                                src="/hospital-logo-ahli.png" 
                                    sx={{ 
                                        width: 120, 
                                        height: 120, 
                                        margin: '0 auto',
                                        bgcolor: 'primary.main',
                                        border: '4px solid white',
                                        boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Box 
                                    sx={{ 
                                        position: 'absolute', 
                                        bottom: 5, 
                                        right: 5, 
                                        bgcolor: 'success.main', 
                                        width: 20, 
                                        height: 20, 
                                        borderRadius: '50%', 
                                        border: '2px solid white' 
                                    }} 
                                />
                            </Box>
                            
                            <Typography variant="h5" fontWeight="bold" gutterBottom>
                                {user?.fullName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                @{user?.username}
                            </Typography>
                            
                            <Divider sx={{ my: 3 }} />
                            
                            <Stack spacing={2}>
                                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar variant="rounded" sx={{ bgcolor: 'primary.50', color: 'primary.main', borderRadius: '12px' }}>
                                        <Work />
                                    </Avatar>
                                    <Box textAlign="right">
                                        <Typography variant="caption" color="text.secondary" fontWeight="bold">الدور الوظيفي</Typography>
                                        <Typography variant="body1" fontWeight="700">{getRoleLabel(user?.role || '')}</Typography>
                                    </Box>
                                </Box>
                                
                                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar variant="rounded" sx={{ bgcolor: 'info.50', color: 'info.main', borderRadius: '12px' }}>
                                        <Email />
                                    </Avatar>
                                    <Box textAlign="right">
                                        <Typography variant="caption" color="text.secondary" fontWeight="bold">البريد الإلكتروني</Typography>
                                        <Typography variant="body1" fontWeight="700" sx={{ wordBreak: 'break-all' }}>{user?.email}</Typography>
                                    </Box>
                                </Box>

                                {user?.phone && (
                                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar variant="rounded" sx={{ bgcolor: 'success.50', color: 'success.main', borderRadius: '12px' }}>
                                            <Phone />
                                        </Avatar>
                                        <Box textAlign="right">
                                            <Typography variant="caption" color="text.secondary" fontWeight="bold">رقم الهاتف</Typography>
                                            <Typography variant="body1" fontWeight="700" dir="ltr">{user.phone}</Typography>
                                        </Box>
                                    </Box>
                                )}

                                {user?.department && (
                                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar variant="rounded" sx={{ bgcolor: 'warning.50', color: 'warning.main', borderRadius: '12px' }}>
                                            <Person />
                                        </Avatar>
                                        <Box textAlign="right">
                                            <Typography variant="caption" color="text.secondary" fontWeight="bold">القسم</Typography>
                                            <Typography variant="body1" fontWeight="700">{user.department}</Typography>
                                        </Box>
                                    </Box>
                                )}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* Change Password Form */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper sx={{ p: 4, borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <Box display="flex" alignItems="center" gap={2} mb={4}>
                                <Security color="primary" sx={{ fontSize: 32 }} />
                                <Typography variant="h5" fontWeight="bold">
                                    الأمان وكلمة المرور
                                </Typography>
                            </Box>

                            {message && (
                                <Alert severity={message.type} sx={{ mb: 3, borderRadius: '12px' }}>
                                    {message.text}
                                </Alert>
                            )}

                            <form onSubmit={handlePasswordChange}>
                                <Grid container spacing={3}>
                                    <Grid size={{ xs: 12 }}>
                                        <TextField
                                            fullWidth
                                            label="كلمة المرور الحالية"
                                            name="currentPassword"
                                            type="password"
                                            value={passwordForm.currentPassword}
                                            onChange={handleChange}
                                            required
                                            InputProps={{ sx: { borderRadius: '12px' } }}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <TextField
                                            fullWidth
                                            label="كلمة المرور الجديدة"
                                            name="newPassword"
                                            type="password"
                                            value={passwordForm.newPassword}
                                            onChange={handleChange}
                                            required
                                            helperText="6 أحرف على الأقل"
                                            InputProps={{ sx: { borderRadius: '12px' } }}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <TextField
                                            fullWidth
                                            label="تأكيد كلمة المرور الجديدة"
                                            name="confirmPassword"
                                            type="password"
                                            value={passwordForm.confirmPassword}
                                            onChange={handleChange}
                                            required
                                            InputProps={{ sx: { borderRadius: '12px' } }}
                                        />
                                    </Grid>
                                    
                                    <Grid size={{ xs: 12 }}>
                                        <Divider sx={{ my: 2 }} />
                                        <Box display="flex" justifyContent="flex-end">
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                size="large"
                                                startIcon={<Save />}
                                                disabled={loading}
                                                sx={{ 
                                                    borderRadius: '12px', 
                                                    px: 4,
                                                    boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)'
                                                }}
                                            >
                                                {loading ? <CircularProgress size={24} color="inherit" /> : 'حفظ التغييرات'}
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </form>
                        </Paper>
                    </Grid>
            </Grid>
            </PageTransition>
        </PageContainer>
    );
};

export default Profile;
