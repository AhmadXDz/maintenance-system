import { useState } from 'react';
import {
    Box, Typography, TextField, Button, Alert,
    CircularProgress, InputAdornment, IconButton,
    Tabs, Tab, Divider, useMediaQuery, useTheme,
} from '@mui/material';
import {
    Visibility, VisibilityOff, Login as LoginIcon, PersonAdd,
    Work, LockOutlined, PersonOutline, PhoneOutlined,
    BuildOutlined, AssignmentOutlined, BarChartOutlined,
} from '@mui/icons-material';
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
            {value === index && <Box sx={{ pt: 2.5 }}>{children}</Box>}
        </div>
    );
}

const features = [
    { icon: <AssignmentOutlined />, label: 'إدارة الطلبات', desc: 'تتبع وإدارة كل طلبات الصيانة' },
    { icon: <BuildOutlined />,      label: 'متابعة الفنيين', desc: 'الوقت الفعلي لكل مهمة ميدانية' },
    { icon: <BarChartOutlined />,   label: 'تقارير متقدمة',  desc: 'تحليلات وإحصائيات تشغيلية شاملة' },
];

const stats = [
    { value: '+1,200', label: 'طلب صيانة' },
    { value: '98%',    label: 'معدل الإنجاز' },
    { value: '+45',    label: 'فني معتمد' },
];

const Login = () => {
    const navigate  = useNavigate();
    const muiTheme  = useTheme();
    const isMobile  = useMediaQuery(muiTheme.breakpoints.down('md'));

    const { login } = useAuthStore();
    const [tabValue,      setTabValue]      = useState(0);
    const [loading,       setLoading]       = useState(false);
    const [error,         setError]         = useState('');
    const [success,       setSuccess]       = useState('');
    const [showPassword,  setShowPassword]  = useState(false);
    const [loginForm,     setLoginForm]     = useState({ username: '', password: '' });
    const [registerForm,  setRegisterForm]  = useState({
        username: '', email: '', password: '', confirmPassword: '',
        fullName: '', department: '', phone: '',
    });

    const handleQuickEmployeeLogin = async () => {
        setLoading(true); setError('');
        try {
            const res = await api.post('/auth/guest-login');
            login(res.data.user, res.data.token, res.data.refreshToken);
            navigate('/');
        } catch (err) {
            const e = err as { code?: string; response?: { data?: { message?: string } } };
            if (e.code === 'ECONNABORTED') {
                setError('استغرق الاتصال بالخادم وقتاً طويلاً. تحقق من اتصال الشبكة وحاول مجدداً.');
            } else if (!e.response) {
                setError('تعذر الاتصال بالخادم. تحقق من تشغيل الخادم أو إعداد رابط API.');
            } else {
                setError(e.response.data?.message || 'فشل تسجيل الدخول');
            }
        } finally { setLoading(false); }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault(); setLoading(true); setError('');
        try {
            const res = await api.post('/auth/login', loginForm);
            login(res.data.user, res.data.token, res.data.refreshToken);
            navigate('/');
        } catch (err) {
            const e = err as { code?: string; response?: { data?: { message?: string } } };
            if (e.code === 'ECONNABORTED') {
                setError('استغرق الاتصال بالخادم وقتاً طويلاً. تحقق من اتصال الشبكة وحاول مجدداً.');
            } else if (!e.response) {
                setError('تعذر الاتصال بالخادم. تحقق من تشغيل الخادم أو إعداد رابط API.');
            } else {
                setError(e.response.data?.message || 'اسم المستخدم أو كلمة المرور غير صحيحة');
            }
        } finally { setLoading(false); }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault(); setError('');
        if (!registerForm.username || !registerForm.password || !registerForm.fullName) {
            setError('يرجى تعبئة جميع الحقول المطلوبة'); return;
        }
        if (registerForm.password !== registerForm.confirmPassword) {
            setError('كلمتا المرور غير متطابقتين'); return;
        }
        if (registerForm.password.length < 6) {
            setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return;
        }
        setLoading(true);
        try {
            await api.post('/auth/register', {
                username:  registerForm.username,
                password:  registerForm.password,
                fullName:  registerForm.fullName,
                phone:     registerForm.phone,
            });
            setSuccess('تم إنشاء طلبك بنجاح! بانتظار تفعيل الحساب من قبل المسؤول.');
            setRegisterForm({ username:'', email:'', password:'', confirmPassword:'', fullName:'', department:'', phone:'' });
            setTimeout(() => setTabValue(0), 3000);
        } catch (err) {
            const e = err as { code?: string; response?: { data?: { message?: string; errors?: Array<{ field: string; message: string }> } } };
            if (e.code === 'ECONNABORTED') {
                setError('استغرق الاتصال بالخادم وقتاً طويلاً. تحقق من اتصال الشبكة وحاول مجدداً.');
            } else if (!e.response) {
                setError('تعذر الاتصال بالخادم. تحقق من تشغيل الخادم أو إعداد رابط API.');
            } else if (e.response.data?.errors?.length) {
                setError(e.response.data.errors.map((x) => `${x.field}: ${x.message}`).join('\n'));
            } else {
                setError(e.response?.data?.message || 'فشل في إنشاء الحساب');
            }
        } finally { setLoading(false); }
    };

    /* ─────────────────────────────────────────────────────────
       Shared text-field style override
    ───────────────────────────────────────────────────────── */
    const tfSx = {
        '& .MuiOutlinedInput-root': {
            borderRadius: '10px',
            '&:hover fieldset':  { borderColor: '#7c3aed' },
            '&.Mui-focused fieldset': { borderColor: '#7c3aed', borderWidth: '1.5px' },
        },
        '& label.Mui-focused': { color: '#7c3aed' },
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', overflow: 'hidden' }}>

            {/* ═══════════════════════════════════════════════════════
                LEFT PANEL  —  Aurora dark branding
            ════════════════════════════════════════════════════════ */}
            {!isMobile && (
                <Box sx={{
                    flex: '0 0 46%',
                    position: 'relative',
                    overflow: 'hidden',
                    bgcolor: '#07091a',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    px: { md: 6, lg: 9 },
                    py: 7,
                }}>

                    {/* ── Aurora orbs ── */}
                    <Box sx={{
                        position:'absolute', top:'-18%', right:'-12%',
                        width:580, height:580, borderRadius:'50%',
                        background:'radial-gradient(circle, rgba(124,58,237,0.50) 0%, transparent 70%)',
                        filter:'blur(80px)',
                        animation:'aOrb1 30s ease-in-out infinite',
                        '@keyframes aOrb1':{
                            '0%,100%':{ transform:'translate(0,0) scale(1)' },
                            '33%':    { transform:'translate(-45px,35px) scale(1.07)' },
                            '66%':    { transform:'translate(25px,-22px) scale(0.94)' },
                        },
                    }}/>
                    <Box sx={{
                        position:'absolute', bottom:'-18%', left:'-8%',
                        width:500, height:500, borderRadius:'50%',
                        background:'radial-gradient(circle, rgba(37,99,235,0.42) 0%, transparent 70%)',
                        filter:'blur(90px)',
                        animation:'aOrb2 38s ease-in-out infinite 6s',
                        '@keyframes aOrb2':{
                            '0%,100%':{ transform:'translate(0,0) scale(1)' },
                            '50%':    { transform:'translate(32px,-44px) scale(1.1)' },
                        },
                    }}/>
                    <Box sx={{
                        position:'absolute', top:'38%', left:'28%',
                        width:400, height:400, borderRadius:'50%',
                        background:'radial-gradient(circle, rgba(14,165,233,0.28) 0%, transparent 70%)',
                        filter:'blur(70px)',
                        animation:'aOrb3 24s ease-in-out infinite 12s',
                        '@keyframes aOrb3':{
                            '0%,100%':{ transform:'translate(0,0) scale(1)' },
                            '50%':    { transform:'translate(-28px,18px) scale(1.06)' },
                        },
                    }}/>

                    {/* ── Subtle horizontal line grid ── */}
                    <Box sx={{
                        position:'absolute', inset:0, pointerEvents:'none',
                        backgroundImage:'linear-gradient(rgba(255,255,255,0.016) 1px, transparent 1px)',
                        backgroundSize:'100% 64px',
                    }}/>

                    {/* ── Content ── */}
                    <Box sx={{ position:'relative', zIndex:1 }}>

                        {/* Logo */}
                        <motion.div initial={{ opacity:0, y:-14 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6 }}>
                            <Box display="flex" alignItems="center" gap={1.75} mb={5}>
                                <Box sx={{
                                    width:48, height:48, borderRadius:'50%', flexShrink:0,
                                    background:'white',
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                    boxShadow:'0 2px 12px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.15)',
                                }}>
                                    <Box component="img" src="/hospital-logo-ahli.png" alt="logo"
                                        sx={{ width:38, height:38, objectFit:'contain' }}
                                        onError={(e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display='none'; }}
                                    />
                                </Box>
                                <Box>
                                    <Typography sx={{ fontFamily:"'Cairo',sans-serif", fontWeight:700, fontSize:'0.98rem', color:'white', lineHeight:1.1 }}>
                                        المستشفى الأهلي
                                    </Typography>
                                    <Typography sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.7rem', color:'rgba(255,255,255,0.38)', letterSpacing:'0.05em' }}>
                                        الخليل · فلسطين
                                    </Typography>
                                </Box>
                            </Box>
                        </motion.div>

                        {/* Headline */}
                        <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.65, delay:0.1 }}>
                            <Typography sx={{
                                fontFamily:"'Cairo',sans-serif", fontWeight:800, lineHeight:1.15,
                                fontSize:{ md:'2.1rem', lg:'2.6rem' }, color:'white', mb:1.5, letterSpacing:'-0.03em',
                            }}>
                                نظام إدارة<br/>
                                <Box component="span" sx={{
                                    background:'linear-gradient(100deg, #a78bfa 0%, #60a5fa 50%, #34d399 100%)',
                                    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
                                }}>
                                    الصيانة الهندسية
                                </Box>
                            </Typography>
                            <Typography sx={{
                                fontFamily:"'Tajawal',sans-serif", fontSize:'0.9rem',
                                color:'rgba(255,255,255,0.42)', lineHeight:1.8, mb:4.5, maxWidth:360,
                            }}>
                                منصة متكاملة لإدارة دورة حياة طلبات الصيانة، ومتابعة الفنيين، وتحليل الأداء التشغيلي.
                            </Typography>
                        </motion.div>

                        {/* Stats bar */}
                        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.55, delay:0.2 }}>
                            <Box sx={{
                                display:'flex', mb:4.5,
                                border:'1px solid rgba(255,255,255,0.07)',
                                borderRadius:'14px', overflow:'hidden',
                                bgcolor:'rgba(255,255,255,0.03)',
                                backdropFilter:'blur(12px)',
                            }}>
                                {stats.map((s, i) => (
                                    <Box key={i} sx={{
                                        flex:1, textAlign:'center', py:2.25,
                                        borderRight: i < stats.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                                        transition:'bgcolor 0.2s',
                                        '&:hover':{ bgcolor:'rgba(255,255,255,0.04)' },
                                    }}>
                                        <Typography sx={{
                                            fontFamily:"'Cairo',sans-serif", fontWeight:800,
                                            fontSize:'1.3rem', color:'white', lineHeight:1,
                                        }}>
                                            {s.value}
                                        </Typography>
                                        <Typography sx={{
                                            fontFamily:"'Tajawal',sans-serif", fontSize:'0.68rem',
                                            color:'rgba(255,255,255,0.35)', mt:0.6, letterSpacing:'0.03em',
                                        }}>
                                            {s.label}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </motion.div>

                        {/* Features */}
                        <Box sx={{ display:'flex', flexDirection:'column', gap:0.75 }}>
                            {features.map((f, i) => (
                                <motion.div key={i} initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.45, delay:0.28 + i * 0.07 }}>
                                    <Box display="flex" alignItems="center" gap={1.75} sx={{
                                        px:2, py:1.25, borderRadius:'11px',
                                        border:'1px solid rgba(255,255,255,0.055)',
                                        bgcolor:'rgba(255,255,255,0.025)',
                                        transition:'all 0.2s',
                                        cursor:'default',
                                        '&:hover':{ bgcolor:'rgba(255,255,255,0.065)', borderColor:'rgba(255,255,255,0.1)' },
                                    }}>
                                        <Box sx={{
                                            width:32, height:32, borderRadius:'8px', flexShrink:0,
                                            background:'rgba(124,58,237,0.18)',
                                            border:'1px solid rgba(124,58,237,0.28)',
                                            display:'flex', alignItems:'center', justifyContent:'center',
                                            '& svg':{ fontSize:16, color:'#a78bfa' },
                                        }}>
                                            {f.icon}
                                        </Box>
                                        <Box>
                                            <Typography sx={{ fontFamily:"'Cairo',sans-serif", fontWeight:700, fontSize:'0.8rem', color:'rgba(255,255,255,0.85)', lineHeight:1.2 }}>
                                                {f.label}
                                            </Typography>
                                            <Typography sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.7rem', color:'rgba(255,255,255,0.32)', mt:0.15 }}>
                                                {f.desc}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </motion.div>
                            ))}
                        </Box>

                        {/* Live badge */}
                        <Box sx={{
                            mt:3.5, display:'inline-flex', alignItems:'center', gap:0.75,
                            px:1.5, py:0.55, borderRadius:'999px',
                            border:'1px solid rgba(255,255,255,0.07)',
                            bgcolor:'rgba(255,255,255,0.035)',
                        }}>
                            <Box sx={{
                                width:6, height:6, borderRadius:'50%', bgcolor:'#4ade80',
                                animation:'livePulse 2.4s ease-in-out infinite',
                                '@keyframes livePulse':{
                                    '0%,100%':{ boxShadow:'0 0 0 2px rgba(74,222,128,0.25)' },
                                    '50%':    { boxShadow:'0 0 0 5px rgba(74,222,128,0.07)' },
                                },
                            }}/>
                            <Typography sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.7rem', color:'rgba(255,255,255,0.4)', letterSpacing:'0.04em' }}>
                                النظام يعمل · v1.0
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}

            {/* ═══════════════════════════════════════════════════════
                RIGHT PANEL  —  Clean white form
            ════════════════════════════════════════════════════════ */}
            <Box sx={{
                flex:1, display:'flex', flexDirection:'column',
                alignItems:'center', justifyContent:'center',
                bgcolor:'#ffffff',
                px:{ xs:3, sm:5, md:6, lg:8 }, py:5,
                overflowY:'auto',
            }}>
                <Box sx={{ width:'100%', maxWidth:400 }}>
                    <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>

                        {/* Mobile logo */}
                        {isMobile && (
                            <Box textAlign="center" mb={4}>
                                <Box sx={{
                                    width:56, height:56, borderRadius:'50%', mx:'auto', mb:1.5,
                                    background:'white',
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                    boxShadow:'0 4px 20px rgba(0,0,0,0.12)',
                                    border:'1.5px solid #E2E8F0',
                                }}>
                                    <Box component="img" src="/hospital-logo-ahli.png" alt=""
                                        sx={{ width:44, height:44, objectFit:'contain' }}
                                        onError={(e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display='none'; }}
                                    />
                                </Box>
                                <Typography sx={{ fontFamily:"'Cairo',sans-serif", fontWeight:800, fontSize:'1.1rem', color:'#0f172a' }}>
                                    المستشفى الأهلي
                                </Typography>
                            </Box>
                        )}

                        {/* Page header */}
                        <Box mb={3.5}>
                            <Typography sx={{
                                fontFamily:"'Cairo',sans-serif", fontWeight:800,
                                fontSize:'1.65rem', color:'#0f172a', letterSpacing:'-0.03em', lineHeight:1.15,
                            }}>
                                أهلاً بك 👋
                            </Typography>
                            <Typography sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.88rem', color:'#94a3b8', mt:0.5 }}>
                                سجّل دخولك للوصول إلى لوحة التحكم
                            </Typography>
                        </Box>

                        {/* Card */}
                        <Box sx={{
                            bgcolor:'white', borderRadius:'20px',
                            border:'1px solid #f1f5f9',
                            boxShadow:'0 1px 4px rgba(15,23,42,0.05), 0 8px 32px rgba(15,23,42,0.08)',
                            overflow:'hidden',
                        }}>
                            {/* Tabs */}
                            <Box sx={{ borderBottom:'1px solid #f8fafc' }}>
                                <Tabs
                                    value={tabValue}
                                    onChange={(_, v) => { setTabValue(v); setError(''); }}
                                    variant="fullWidth"
                                    sx={{
                                        px:0.5, pt:0.5,
                                        '& .MuiTab-root':{ fontFamily:"'Cairo',sans-serif", fontWeight:600, fontSize:'0.84rem', textTransform:'none', py:1.5 },
                                        '& .Mui-selected':{ color:'#7c3aed !important', fontWeight:700 },
                                        '& .MuiTabs-indicator':{
                                            background:'linear-gradient(90deg,#7c3aed,#2563eb)',
                                            height:'2px', borderRadius:'2px 2px 0 0',
                                        },
                                    }}
                                >
                                    <Tab label="تسجيل الدخول" icon={<LoginIcon sx={{ fontSize:16 }}/>} iconPosition="start"/>
                                    <Tab label="حساب فني جديد" icon={<PersonAdd sx={{ fontSize:16 }}/>} iconPosition="start"/>
                                </Tabs>
                            </Box>

                            <Box sx={{ px:{ xs:2.5, sm:3.5 }, pb:3.5 }}>
                                {error   && <Alert severity="error"   sx={{ mt:2.5, borderRadius:'10px', fontSize:'0.8rem' }} onClose={() => setError('')}>{error}</Alert>}
                                {success && <Alert severity="success" sx={{ mt:2.5, borderRadius:'10px', fontSize:'0.8rem' }} onClose={() => setSuccess('')}>{success}</Alert>}

                                {/* ── Login ── */}
                                <TabPanel value={tabValue} index={0}>
                                    <Button
                                        fullWidth variant="contained" size="large"
                                        onClick={handleQuickEmployeeLogin}
                                        disabled={loading}
                                        startIcon={loading ? undefined : <Work sx={{ fontSize:18 }}/>}
                                        sx={{
                                            py:1.5, fontFamily:"'Cairo',sans-serif", fontWeight:700, fontSize:'0.9rem',
                                            borderRadius:'11px', textTransform:'none',
                                            background:'linear-gradient(135deg,#7c3aed 0%,#4f46e5 50%,#2563eb 100%)',
                                            boxShadow:'0 4px 18px rgba(124,58,237,0.38)',
                                            transition:'all 0.22s',
                                            '&:hover':{ boxShadow:'0 8px 26px rgba(124,58,237,0.52)', transform:'translateY(-1px)' },
                                            '&:active':{ transform:'translateY(0)' },
                                            mb:0.75,
                                        }}
                                    >
                                        {loading ? <CircularProgress size={21} color="inherit"/> : 'دخول سريع للموظفين'}
                                    </Button>
                                    <Typography variant="caption" align="center" display="block" color="text.secondary"
                                        sx={{ fontFamily:"'Tajawal',sans-serif", mb:2, fontSize:'0.73rem' }}>
                                        دخول فوري كموظف عام بدون بيانات
                                    </Typography>

                                    <Divider sx={{ mb:2 }}>
                                        <Typography sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.72rem', color:'#cbd5e1', px:0.5 }}>
                                            أو بالبيانات
                                        </Typography>
                                    </Divider>

                                    <Box component="form" onSubmit={handleLogin}>
                                        <TextField fullWidth label="اسم المستخدم" margin="dense"
                                            value={loginForm.username}
                                            onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                                            autoComplete="username" sx={tfSx}
                                            InputProps={{ startAdornment:<InputAdornment position="start"><PersonOutline sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment> }}
                                        />
                                        <TextField fullWidth label="كلمة المرور" margin="dense"
                                            type={showPassword ? 'text' : 'password'}
                                            value={loginForm.password}
                                            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                            autoComplete="current-password" sx={tfSx}
                                            InputProps={{
                                                startAdornment:<InputAdornment position="start"><LockOutlined sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment>,
                                                endAdornment:(
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                                            {showPassword ? <VisibilityOff sx={{ fontSize:17 }}/> : <Visibility sx={{ fontSize:17 }}/>}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                        <Button type="submit" fullWidth variant="outlined" size="large" disabled={loading}
                                            sx={{
                                                mt:2, py:1.35, borderRadius:'11px', textTransform:'none',
                                                fontSize:'0.9rem', fontFamily:"'Cairo',sans-serif", fontWeight:700,
                                                borderColor:'#7c3aed', color:'#7c3aed', borderWidth:'1.5px',
                                                '&:hover':{ borderWidth:'1.5px', bgcolor:'rgba(124,58,237,0.04)', borderColor:'#6d28d9' },
                                            }}
                                        >
                                            {loading ? <CircularProgress size={21} color="inherit"/> : 'تسجيل الدخول'}
                                        </Button>
                                        <Typography variant="caption" color="text.secondary" align="center" display="block" mt={1.5}
                                            sx={{ fontFamily:"'Tajawal',sans-serif", fontSize:'0.72rem' }}>
                                            للمسؤولين والفنيين المعتمدين فقط
                                        </Typography>
                                    </Box>
                                </TabPanel>

                                {/* ── Register ── */}
                                <TabPanel value={tabValue} index={1}>
                                    <Box component="form" onSubmit={handleRegister}>
                                        <TextField fullWidth required label="الاسم الكامل" margin="dense" sx={tfSx}
                                            value={registerForm.fullName}
                                            onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                                            InputProps={{ startAdornment:<InputAdornment position="start"><PersonOutline sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment> }}
                                        />
                                        <TextField fullWidth required label="اسم المستخدم" margin="dense" sx={tfSx}
                                            value={registerForm.username}
                                            onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                                            helperText="سيتم استخدامه لتسجيل الدخول"
                                            InputProps={{ startAdornment:<InputAdornment position="start"><PersonOutline sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment> }}
                                        />
                                        <TextField fullWidth label="رقم الهاتف" margin="dense" sx={tfSx}
                                            value={registerForm.phone}
                                            onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                                            InputProps={{ startAdornment:<InputAdornment position="start"><PhoneOutlined sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment> }}
                                        />
                                        <TextField fullWidth required label="كلمة المرور" margin="dense" sx={tfSx}
                                            type={showPassword ? 'text' : 'password'}
                                            value={registerForm.password}
                                            onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                                            helperText="6 أحرف على الأقل"
                                            InputProps={{
                                                startAdornment:<InputAdornment position="start"><LockOutlined sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment>,
                                                endAdornment:(
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                                            {showPassword ? <VisibilityOff sx={{ fontSize:17 }}/> : <Visibility sx={{ fontSize:17 }}/>}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                        <TextField fullWidth required label="تأكيد كلمة المرور" margin="dense" sx={tfSx}
                                            type={showPassword ? 'text' : 'password'}
                                            value={registerForm.confirmPassword}
                                            onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                                            InputProps={{ startAdornment:<InputAdornment position="start"><LockOutlined sx={{ fontSize:18, color:'#cbd5e1' }}/></InputAdornment> }}
                                        />
                                        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                                            sx={{
                                                mt:2, py:1.35, borderRadius:'11px', textTransform:'none',
                                                fontSize:'0.9rem', fontFamily:"'Cairo',sans-serif", fontWeight:700,
                                                background:'linear-gradient(135deg,#7c3aed,#2563eb)',
                                                boxShadow:'0 4px 18px rgba(124,58,237,0.32)',
                                                '&:hover':{ boxShadow:'0 8px 24px rgba(124,58,237,0.48)', transform:'translateY(-1px)' },
                                            }}
                                        >
                                            {loading ? <CircularProgress size={21} color="inherit"/> : 'إنشاء الحساب'}
                                        </Button>
                                    </Box>
                                </TabPanel>
                            </Box>
                        </Box>

                        {/* Footer */}
                        <Box textAlign="center" mt={3}>
                            <Typography variant="caption" display="block"
                                sx={{ fontFamily:"'Tajawal',sans-serif", color:'#e2e8f0', fontSize:'0.7rem', lineHeight:2 }}>
                                دائرة الهندسة والصيانة · المستشفى الأهلي · الخليل
                            </Typography>
                        </Box>

                    </motion.div>
                </Box>
            </Box>

        </Box>
    );
};

export default Login;
