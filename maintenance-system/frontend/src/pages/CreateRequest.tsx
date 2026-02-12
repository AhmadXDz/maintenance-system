import { useState } from 'react';
import {
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    MenuItem,
    Alert,
    CircularProgress,
    Stepper,
    Step,
    StepLabel,
    Card,
    CardContent,
    IconButton,
    Box,
    InputAdornment,
    Divider,
    Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { requestService, type CreateRequestData } from '../services/requestService';
import { useAuthStore } from '../store/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowForward, 
    ChevronRight, 
    ChevronLeft, 
    Send, 
    Person,
    Engineering,
    LocalHospital,
    ElectricalServices,
    Plumbing,
    AcUnit,
    Chair,
    MedicalServices,
    Build,
    Room,
    Warning,
    Phone,
    Description
} from '@mui/icons-material';
import PageContainer from '../components/layout/PageContainer';

// أقسام المستشفى الأهلي
const hospitalDepartments = [
    'قسم الطوارئ',
    'العيادات الخارجية',
    'العناية المركزة (ICU)',
    'العمليات الجراحية',
    'قسم الباطني',
    'قسم الأطفال',
    'قسم الولادة',
    'المختبرات الطبية',
    'قسم الأشعة',
    'الصيدلية المركزية',
    'الإدارة والمكاتب',
    'المطبخ والكافتيريا',
    'المرافق العامة والممرات',
    'أخرى'
];

const categories = [
    { value: 'ELECTRICAL', label: 'كهرباء', icon: <ElectricalServices color="primary" /> },
    { value: 'PLUMBING', label: 'سباكة', icon: <Plumbing color="info" /> },
    { value: 'HVAC', label: 'تكييف وتهوية', icon: <AcUnit color="info" /> },
    { value: 'FURNITURE', label: 'أثاث ومفروشات', icon: <Chair color="warning" /> },
    { value: 'EQUIPMENT', label: 'معدات طبية', icon: <MedicalServices color="error" /> },
    { value: 'OTHER', label: 'صيانة عامة', icon: <Build color="success" /> },
];

const priorities = [
    { value: 'LOW', label: 'منخفض - صيانة روتينية', color: 'info' },
    { value: 'MEDIUM', label: 'متوسط - لا يؤثر على العمل', color: 'success' },
    { value: 'HIGH', label: 'عالي - يؤثر جزئياً على العمل', color: 'warning' },
    { value: 'URGENT', label: 'طاريء - توقف تام/خطر', color: 'error' },
];

const steps = ['بيانات الطلب', 'المراجعة والإرسال'];

const CreateRequest = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState<CreateRequestData>({
        title: '',
        description: '',
        category: '',
        priority: 'MEDIUM',
        location: '',
        floor: '',
        roomNumber: '',
        contactPhone: user?.phone || '',
        requesterName: user?.fullName || '',
        department: user?.department || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNext = () => {
        if (activeStep === 0) {
            if (!formData.category || !formData.location || !formData.description) {
                setError('يرجى تعبئة الحقول الإجبارية (*)');
                return;
            }
            if (formData.description.length < 10) {
                setError('الوصف يجب أن يكون 10 أحرف على الأقل');
                return;
            }
        }

        setError('');
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // Auto-generate title
            const categoryLabel = categories.find(c => c.value === formData.category)?.label || 'صيانة عامة';
            const generatedTitle = `طلب ${categoryLabel} - ${formData.location}`;
            
            await requestService.createRequest({
                ...formData,
                title: generatedTitle
            });
            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 3000);
        } catch (err: unknown) {
            console.error(err);
            setError((err as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل في إنشاء الطلب');
            setLoading(false);
        }
    };

    if (success) {
        return (
            <PageContainer maxWidth="sm">
                <Box display="flex" alignItems="center" justifyContent="center" minHeight="60vh">
                    <Card sx={{ p: 6, textAlign: 'center', borderRadius: '32px', boxShadow: '0 20px 50px rgba(5, 150, 105, 0.15)' }}>
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
                            <Box sx={{ bgcolor: 'success.main', color: '#ffffff', width: 100, height: 100, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                <Send sx={{ fontSize: 50 }} />
                            </Box>
                        </motion.div>
                        <Typography variant="h4" fontWeight="800" gutterBottom sx={{ color: 'success.dark' }}>تم إرسال الطلب!</Typography>
                        <Typography color="text.secondary" mb={4}>شكراً لك، تم استلام طلب الصيانة وسيتم التعامل معه من قبل الفريق المختص.</Typography>
                        <CircularProgress size={30} color="success" />
                    </Card>
                </Box>
            </PageContainer>
        );
    }

    return (
        <PageContainer maxWidth="md">
                <Box mb={{ xs: 3, sm: 4 }} display="flex" alignItems="center" gap={2}>
                    <IconButton 
                        onClick={() => navigate('/')} 
                        sx={{ 
                            bgcolor: 'white', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            '&:hover': { bgcolor: 'grey.50' },
                            display: { xs: 'none', sm: 'flex' }
                        }}
                    >
                        <ArrowForward />
                    </IconButton>
                    <Box>
                        <Typography variant="h4" fontWeight="800" color="primary.main" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' } }}>إنشاء طلب صيانة جديد</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.85rem', sm: '0.875rem' } }}>يرجى ملء البيانات التالية لإبلاغ فريق الصيانة</Typography>
                    </Box>
                </Box>

                <Paper sx={{ p: { xs: 2, sm: 3, md: 5 }, borderRadius: { xs: '16px', sm: '20px', md: '24px' }, boxShadow: '0 8px 32px rgba(0,0,0,0.05)', border: '1px solid', borderColor: 'divider' }}>
                    <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: { xs: 3, sm: 4, md: 6 }, display: { xs: 'flex', sm: 'flex' } }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel sx={{ '& .MuiStepLabel-label': { fontSize: { xs: '0.75rem', sm: '0.875rem' } } }}>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} icon={<Warning />}>{error}</Alert>}

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Box component="form">
                                 {activeStep === 0 && (
                                    <Grid container spacing={3}>
                                        <Grid size={{ xs: 12 }}>
                                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                <LocalHospital color="primary" fontSize="small" />
                                                <Typography variant="subtitle2" fontWeight="bold">بيانات الموقع والمشكلة</Typography>
                                            </Box>
                                        </Grid>
                                        
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                select
                                                fullWidth
                                                label="القسم / المبنى *"
                                                name="location"
                                                value={formData.location}
                                                onChange={handleChange}
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                                SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: '12px' } } } }}
                                            >
                                                {hospitalDepartments.map((dept) => (
                                                    <MenuItem key={dept} value={dept}>
                                                        {dept}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                        <Grid size={{ xs: 6, md: 3 }}>
                                            <TextField
                                                fullWidth
                                                label="الطابق"
                                                name="floor"
                                                value={formData.floor}
                                                onChange={handleChange}
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 6, md: 3 }}>
                                            <TextField
                                                fullWidth
                                                label="رقم الغرفة"
                                                name="roomNumber"
                                                value={formData.roomNumber}
                                                onChange={handleChange}
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                            />
                                        </Grid>

                                        <Grid size={{ xs: 12 }}>
                                            <Divider sx={{ my: 1 }} />
                                            <Box display="flex" alignItems="center" gap={1} mb={1} mt={2}>
                                                <Engineering color="primary" fontSize="small" />
                                                <Typography variant="subtitle2" fontWeight="bold">تفاصيل الفئة</Typography>
                                            </Box>
                                        </Grid>

                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                select
                                                fullWidth
                                                label="فئة العطل *"
                                                name="category"
                                                value={formData.category}
                                                onChange={handleChange}
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                                SelectProps={{ 
                                                    MenuProps: { PaperProps: { sx: { borderRadius: '12px' } } },
                                                    renderValue: (selected) => {
                                                        const category = categories.find(c => c.value === selected);
                                                        return (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                {category?.icon}
                                                                <Typography>{category?.label}</Typography>
                                                            </Box>
                                                        );
                                                    }
                                                }}
                                            >
                                                {categories.map((option) => (
                                                    <MenuItem key={option.value} value={option.value} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5 }}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24 }}>
                                                            {option.icon}
                                                        </Box>
                                                        <Typography fontWeight="500">{option.label}</Typography>
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                select
                                                fullWidth
                                                label="درجة الأهمية *"
                                                name="priority"
                                                value={formData.priority}
                                                onChange={handleChange}
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                                SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: '12px' } } } }}
                                            >
                                                {priorities.map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: `${option.color}.main` }} />
                                                            {option.label}
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid size={{ xs: 12 }}>
                                            <Divider sx={{ my: 1 }} />
                                            <Box display="flex" alignItems="center" gap={1} mb={1} mt={2}>
                                                <Description color="primary" fontSize="small" />
                                                <Typography variant="subtitle2" fontWeight="bold">تفاصيل المشكلة</Typography>
                                            </Box>
                                        </Grid>

                                        <Grid size={{ xs: 12 }}>
                                            <TextField
                                                fullWidth
                                                label="المشكلة *"
                                                name="description"
                                                multiline
                                                rows={4}
                                                value={formData.description}
                                                onChange={handleChange}
                                                placeholder="الرجاء كتابة تفاصيل المشكلة بدقة لمساعدة الفني..."
                                                InputProps={{ sx: { borderRadius: '12px' } }}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                fullWidth
                                                label="اسم مقدم الطلب (اختياري)"
                                                name="requesterName"
                                                value={formData.requesterName}
                                                onChange={handleChange}
                                                helperText="هذا الاسم سيظهر للفنيين ومسؤول النظام فقط"
                                                InputProps={{ 
                                                    sx: { borderRadius: '12px' },
                                                    startAdornment: <InputAdornment position="start"><Person color="action" fontSize="small" /></InputAdornment>
                                                }}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                fullWidth
                                                label="رقم الهاتف للتواصل"
                                                name="contactPhone"
                                                value={formData.contactPhone}
                                                onChange={handleChange}
                                                InputProps={{ 
                                                    sx: { borderRadius: '12px' },
                                                    startAdornment: <InputAdornment position="start"><Phone color="action" fontSize="small" /></InputAdornment>
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                )}

                                {activeStep === 1 && (
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold" mb={3} color="primary.dark">مراجعة تفاصيل الطلب</Typography>
                                         <Card variant="outlined" sx={{ borderRadius: '16px', bgcolor: 'grey.50', border: '1px solid', borderColor: 'divider' }}>
                                            <CardContent>
                                                <Grid container spacing={3}>
                                                    <Grid size={{ xs: 12 }}>
                                                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                                                            <Warning color="warning" />
                                                            <Typography variant="h6" fontWeight="bold">{categories.find(c => c.value === formData.category)?.label} - {formData.location}</Typography>
                                                            <Chip 
                                                                label={priorities.find(p => p.value === formData.priority)?.label.split(' - ')[0]} 
                                                                color={priorities.find(p => p.value === formData.priority)?.color as "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"}
                                                                size="small"
                                                                sx={{ mr: 1 }}
                                                            />
                                                        </Box>
                                                        <Divider />
                                                    </Grid>
                                                    
                                                    <Grid size={{ xs: 12, sm: 6 }}>
                                                        <Box display="flex" gap={1} mb={1}>
                                                            <Room fontSize="small" color="action" />
                                                            <Typography variant="body2" color="text.secondary">الموقع:</Typography>
                                                            <Typography variant="body2" fontWeight="bold">
                                                                {formData.location}
                                                                {formData.floor && ` - طابق ${formData.floor}`}
                                                                {formData.roomNumber && ` - غرفة ${formData.roomNumber}`}
                                                            </Typography>
                                                        </Box>
                                                    </Grid>
                                                    
                                                    <Grid size={{ xs: 12, sm: 6 }}>
                                                        <Box display="flex" gap={1} mb={1}>
                                                            <Engineering fontSize="small" color="action" />
                                                            <Typography variant="body2" color="text.secondary">الفئة:</Typography>
                                                            <Typography variant="body2" fontWeight="bold">
                                                                {categories.find(c => c.value === formData.category)?.label}
                                                            </Typography>
                                                        </Box>
                                                    </Grid>

                                                    <Grid size={{ xs: 12, sm: 6 }}>
                                                        <Box display="flex" gap={1} mb={1}>
                                                            <Person fontSize="small" color="action" />
                                                            <Typography variant="body2" color="text.secondary">مقدم الطلب:</Typography>
                                                            <Typography variant="body2" fontWeight="bold">{formData.requesterName || user?.fullName}</Typography>
                                                        </Box>
                                                    </Grid>

                                                    <Grid size={{ xs: 12, sm: 6 }}>
                                                        <Box display="flex" gap={1} mb={1}>
                                                            <Phone fontSize="small" color="action" />
                                                            <Typography variant="body2" color="text.secondary">هاتف التواصل:</Typography>
                                                            <Typography variant="body2" fontWeight="bold">{formData.contactPhone || 'غير محدد'}</Typography>
                                                        </Box>
                                                    </Grid>

                                                    <Grid size={{ xs: 12 }}>
                                                        <Box bgcolor="white" p={2} borderRadius={2} border={1} borderColor="grey.200">
                                                            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>وصف المشكلة:</Typography>
                                                            <Typography variant="body1">{formData.description}</Typography>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </CardContent>
                                        </Card>
                                        <Box mt={3} p={2} sx={{ bgcolor: 'info.soft', color: 'info.dark', borderRadius: '12px', display: 'flex', gap: 2, alignItems: 'center', border: '1px solid', borderColor: 'info.main' }}>
                                            <Engineering />
                                            <Typography variant="body2">
                                                بمجرد إرسال الطلب، سيتم توجيهه آلياً إلى القسم الهندسي المختص وتعيين فني للصيانة حسب الأولوية.
                                            </Typography>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </motion.div>
                    </AnimatePresence>

                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, justifyContent: 'space-between', gap: { xs: 2, sm: 0 }, mt: { xs: 4, sm: 5, md: 6 } }}>
                        <Button 
                            onClick={activeStep === 0 ? () => navigate('/') : handleBack} 
                            startIcon={<ChevronRight />}
                            fullWidth={window.innerWidth < 600}
                            sx={{ fontWeight: 'bold', borderRadius: '10px', minWidth: { xs: '100%', sm: 'auto' } }}
                            size="large"
                        >
                            {activeStep === 0 ? 'إلغاء' : 'السابق'}
                        </Button>
                        
                        <Button
                            variant="contained"
                            onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
                            disabled={loading}
                            endIcon={activeStep === steps.length - 1 ? <Send /> : <ChevronLeft />}
                            fullWidth={window.innerWidth < 600}
                            sx={{ px: { xs: 3, sm: 5 }, fontWeight: 'bold', borderRadius: '10px', minWidth: { xs: '100%', sm: 'auto' } }}
                            size="large"
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : activeStep === steps.length - 1 ? 'إرسال الطلب' : 'التالي'}
                        </Button>
                    </Box>
            </Paper>
        </PageContainer>
    );
};

export default CreateRequest;
