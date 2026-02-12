import { useState } from 'react';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    CircularProgress,
    InputAdornment,
    IconButton,
    Tabs,
    Tab,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { Visibility, VisibilityOff, Login as LoginIcon, PersonAdd, Work } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
    return (
        <div role="tabpanel" hidden={value !== index} {...other}>
            {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
        </div>
    );
}

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Login form
    const [loginForm, setLoginForm] = useState({
        username: '',
        password: '',
    });

    // Registration form for technicians
    const [registerForm, setRegisterForm] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        department: '',
        phone: '',
    });

    const handleQuickEmployeeLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/login', {
                username: 'employee',
                password: 'employee123',
            });

            login(response.data.user, response.data.token, response.data.refreshToken);
            navigate('/');
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'فشل تسجيل الدخول');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', loginForm);
            login(response.data.user, response.data.token, response.data.refreshToken);
            navigate('/');
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'اسم المستخدم أو كلمة المرور غير صحيحة');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!registerForm.username || !registerForm.password || !registerForm.fullName) {
            setError('يرجى تعبئة جميع الحقول المطلوبة');
            return;
        }

        if (registerForm.password !== registerForm.confirmPassword) {
            setError('كلمتا المرور غير متطابقتين');
            return;
        }

        if (registerForm.password.length < 6) {
            setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/register', {
                username: registerForm.username,
                password: registerForm.password,
                fullName: registerForm.fullName,
                phone: registerForm.phone
            });

            setError('');
            // Show success message and reset form
            setSuccess('تم إنشاء طلبك بنجاح! بانتظار تفعيل الحساب من قبل المسؤول قبل تمكنك من تسجيل الدخول.');
            setRegisterForm({
                username: '',
                email: '',
                password: '',
                confirmPassword: '',
                fullName: '',
                department: '',
                phone: '',
            });
            // Switch to login tab after a delay
            setTimeout(() => setTabValue(0), 3000);
        } catch (err) {
            const error = err as { response?: { data?: { message?: string; errors?: Array<{ field: string; message: string }> } } };
            
            // Show detailed validation errors if available
            if (error.response?.data?.errors && error.response.data.errors.length > 0) {
                const errorMessages = error.response.data.errors.map((e: { field: string; message: string }) => `${e.field}: ${e.message}`).join('\n');
                setError(errorMessages);
            } else {
                setError(error.response?.data?.message || 'فشل في إنشاء الحساب');
            }
        } finally {
            setLoading(false);
        }
    };

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                position: 'relative',
                overflow: 'hidden',
                px: { xs: 1.5, sm: 3 },
                py: { xs: 2, sm: 4 },
            }}
        >
            {/* Animated background circles - hidden on mobile for performance */}
            {!isMobile && (
                <>
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-10%',
                            right: '-5%',
                            width: '500px',
                            height: '500px',
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.1)',
                            animation: 'float 6s ease-in-out infinite',
                            '@keyframes float': {
                                '0%, 100%': { transform: 'translateY(0px)' },
                                '50%': { transform: 'translateY(-20px)' },
                            },
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: '-10%',
                            left: '-5%',
                            width: '400px',
                            height: '400px',
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.1)',
                            animation: 'float 8s ease-in-out infinite',
                        }}
                    />
                </>
            )}

            <Container maxWidth="sm">
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <Paper
                        elevation={isMobile ? 0 : 24}
                        sx={{
                            p: { xs: 2, sm: 4 },
                            borderRadius: { xs: '16px', sm: '24px' },
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(10px)',
                            width: '100%',
                            maxWidth: { xs: '100%', sm: 'auto' },
                        }}
                    >
                        {/* Logo and Title */}
                        <Box textAlign="center" mb={{ xs: 2, sm: 4 }}>
                            <Box
                                component="img"
                                src="/hospital-logo-ahli.png"
                                alt="شعار المستشفى الأهلي - الخليل"
                                sx={{
                                    width: { xs: 60, sm: 100 },
                                    height: { xs: 60, sm: 100 },
                                    mb: { xs: 1, sm: 2 },
                                    borderRadius: '50%',
                                    objectFit: 'contain',
                                }}
                                onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                            <Typography variant="h4" fontWeight="800" gutterBottom sx={{ color: 'primary.main', fontSize: { xs: '1.25rem', sm: '2rem' } }}>
                                نظام إدارة الصيانة
                            </Typography>
                            <Typography color="text.secondary" fontWeight="600" sx={{ fontSize: { xs: '0.8rem', sm: '1rem' } }}>
                                المستشفى الأهلي - الخليل
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" mt={0.5} sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                دائرة الهندسة والصيانة
                            </Typography>
                        </Box>

                        {error && (
                            <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} onClose={() => setError('')}>
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" sx={{ mb: 3, borderRadius: '12px' }} onClose={() => setSuccess('')}>
                                {success}
                            </Alert>
                        )}

                        {/* Tabs for Login/Register */}
                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                            <Tabs
                                value={tabValue}
                                onChange={(_, newValue) => {
                                    setTabValue(newValue);
                                    setError('');
                                }}
                                variant="fullWidth"
                                sx={{ minHeight: { xs: 42, sm: 48 } }}
                            >
                                <Tab 
                                    label={isMobile ? 'دخول' : 'تسجيل الدخول'}
                                    icon={<LoginIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />}
                                    iconPosition="start"
                                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, minHeight: { xs: 42, sm: 48 }, py: { xs: 0.5, sm: 1 } }}
                                />
                                <Tab 
                                    label={isMobile ? 'حساب جديد' : 'إنشاء حساب فني'}
                                    icon={<PersonAdd sx={{ fontSize: { xs: 18, sm: 24 } }} />}
                                    iconPosition="start"
                                    sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, minHeight: { xs: 42, sm: 48 }, py: { xs: 0.5, sm: 1 } }}
                                />
                            </Tabs>
                        </Box>

                        {/* Login Tab */}
                        <TabPanel value={tabValue} index={0}>
                            {/* Quick Employee Access */}
                            <Box mb={{ xs: 2.5, sm: 4 }}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    size={isMobile ? 'medium' : 'large'}
                                    onClick={handleQuickEmployeeLogin}
                                    disabled={loading}
                                    startIcon={<Work sx={{ fontSize: { xs: 20, sm: 24 } }} />}
                                    sx={{
                                        py: { xs: 1.5, sm: 2 },
                                        fontSize: { xs: '0.95rem', sm: '1.1rem' },
                                        fontWeight: 700,
                                        borderRadius: { xs: '12px', sm: '16px' },
                                        background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                                        boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 12px 28px rgba(16, 185, 129, 0.5)',
                                        },
                                        '&:active': {
                                            transform: 'scale(0.98)',
                                        },
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    {loading ? <CircularProgress size={22} color="inherit" /> : 'دخول سريع للموظفين'}
                                </Button>
                                <Typography variant="caption" color="text.secondary" align="center" display="block" mt={1} sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                    اضغط هنا للدخول الفوري كـ "موظف عام"
                                </Typography>
                            </Box>

                            <Box display="flex" alignItems="center" mb={{ xs: 2, sm: 3 }}>
                                <Box flex={1} height="1px" bgcolor="divider" />
                                <Typography variant="body2" color="text.secondary" px={2} sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, whiteSpace: 'nowrap' }}>
                                    أو تسجيل الدخول اليدوي
                                </Typography>
                                <Box flex={1} height="1px" bgcolor="divider" />
                            </Box>

                            <Box component="form" onSubmit={handleLogin}>
                                <TextField
                                    fullWidth
                                    label="اسم المستخدم"
                                    value={loginForm.username}
                                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                                    margin="normal"
                                    autoComplete="username"
                                    InputProps={{
                                        sx: { borderRadius: '12px' },
                                    }}
                                />
                                <TextField
                                    fullWidth
                                    label="كلمة المرور"
                                    type={showPassword ? 'text' : 'password'}
                                    value={loginForm.password}
                                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                    margin="normal"
                                    autoComplete="current-password"
                                    InputProps={{
                                        sx: { borderRadius: '12px' },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    sx={{
                                        mt: 3,
                                        py: 1.5,
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        fontWeight: 700,
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'تسجيل الدخول'}
                                </Button>
                                <Typography variant="caption" color="text.secondary" align="center" display="block" mt={2}>
                                    للمسؤولين والفنيين فقط
                                </Typography>
                            </Box>
                        </TabPanel>

                        {/* Register Tab */}
                        <TabPanel value={tabValue} index={1}>
                            <Box component="form" onSubmit={handleRegister}>
                                <TextField
                                    fullWidth
                                    required
                                    label="الاسم الكامل"
                                    value={registerForm.fullName}
                                    onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                                    margin="normal"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                                <TextField
                                    fullWidth
                                    required
                                    label="اسم المستخدم"
                                    value={registerForm.username}
                                    onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                                    margin="normal"
                                    autoComplete="username"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                    helperText="سيتم استخدامه لتسجيل الدخول"
                                />
                                <TextField
                                    fullWidth
                                    label="رقم الهاتف"
                                    value={registerForm.phone}
                                    onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                                    margin="normal"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                                <TextField
                                    fullWidth
                                    required
                                    label="كلمة المرور"
                                    type={showPassword ? 'text' : 'password'}
                                    value={registerForm.password}
                                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                                    margin="normal"
                                    autoComplete="new-password"
                                    InputProps={{
                                        sx: { borderRadius: '12px' },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    helperText="6 أحرف على الأقل"
                                />
                                <TextField
                                    fullWidth
                                    required
                                    label="تأكيد كلمة المرور"
                                    type={showPassword ? 'text' : 'password'}
                                    value={registerForm.confirmPassword}
                                    onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                                    margin="normal"
                                    autoComplete="new-password"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    sx={{
                                        mt: 3,
                                        py: 1.5,
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        fontWeight: 700,
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'إنشاء حساب'}
                                </Button>
                            </Box>
                        </TabPanel>

                        {/* Footer */}
                        <Box sx={{ mt: { xs: 2, sm: 4 }, textAlign: 'center' }}>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                                دائرة الهندسة والصيانة - المستشفى الأهلي - الخليل
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" mt={0.5} sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                                📞 +970-2-229-247 | 🌐 www.ahli.org
                            </Typography>
                        </Box>
                    </Paper>
                </motion.div>
            </Container>
        </Box>
    );
};

export default Login;
