import { useState, useEffect } from 'react';
import {
    Grid, // Keep Grid, but use item/container correctly if v1, or size if v2. Mui v5+ uses Grid v2 often as Grid2. Let's stick to simple Grid and fix props.
    Paper,
    Typography,
    Box,
    CircularProgress,
    IconButton,
    Alert,
    Stack,
    LinearProgress
} from '@mui/material';
import { 
    CheckCircle,
    ArrowForward,
    Refresh
} from '@mui/icons-material';
import PageContainer from '../../components/layout/PageContainer';
import PageTransition from '../../components/common/PageTransition';
import { useNavigate } from 'react-router-dom';
import { formatNumber } from '../../utils/formatUtils';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { requestService, type AnalyticsData } from '../../services/requestService';

// Professional Color Palette
const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const Analytics = () => {
    const navigate = useNavigate();
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const response = await requestService.getAnalytics();
            setData(response.data);
            setError('');
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError('فشل في تحميل بيانات التحليلات. يرجى المحاولة مرة أخرى.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setIsMounted(true);
        fetchAnalytics();
    }, []);



    if (loading) {
        return (
            <PageContainer maxWidth="lg">
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress />
                </Box>
            </PageContainer>
        );
    }

    // Helper to calculate totals
    const totalRequests = data?.byStatus?.reduce((acc, curr) => acc + (curr.value || 0), 0) || 0;


    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
            {/* Header & Actions */}
            <Box mb={5} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={3}>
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
                        <Typography variant="h4" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #2563EB 30%, #4F46E5 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 1 }}>
                            لوحة التحليلات المتقدمة
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            نظرة شاملة على أداء الصيانة وكفاءة الفريق
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }}>{error}</Alert>}


            {/* Charts Section 1: Trends & Distribution */}
            <Grid container spacing={3} mb={4}>
                {/* Monthly Request Trends (Area Chart) */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: '24px', height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider' }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                            <Typography variant="h6" fontWeight="bold">اتجاهات الطلبات الشهرية</Typography>
                            <IconButton 
                                size="small" 
                                onClick={fetchAnalytics}
                                title="تحديث البيانات"
                                sx={{ 
                                    bgcolor: 'transparent',
                                    transition: '0.2s',
                                    '&:hover': { bgcolor: 'grey.100', color: 'primary.main' }
                                }}
                            >
                                <Refresh />
                            </IconButton>
                        </Box>
                        <Box sx={{ width: '100%', height: 320 }}>
                            {isMounted && (
                                <ResponsiveContainer width="100%" height={320}>
                                    <AreaChart data={data?.monthlyTrends || []}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} />
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                        />
                                        <Area type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" name="عدد الطلبات" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </Box>
                    </Paper>
                </Grid>

                {/* Status Distribution (Doughnut) */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Paper sx={{ p: 3, borderRadius: '24px', height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>توزيع الحالات</Typography>
                        <Box position="relative" sx={{ width: '100%', height: 320 }}>
                            {isMounted && (
                                <ResponsiveContainer width="100%" height={320}>
                                    <PieChart>
                                    <Pie
                                        data={data?.byStatus || []}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        nameKey="status"
                                    >
                                        {data?.byStatus?.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '8px' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                            )}
                            {/* Center Text */}
                            <Box 
                                position="absolute" 
                                top="40%" 
                                left="50%" 
                                sx={{ transform: 'translate(-50%, -50%)', textAlign: 'center' }}
                            >
                                <Typography variant="h4" fontWeight="bold">{formatNumber(totalRequests)}</Typography>
                                <Typography variant="caption" color="text.secondary">طلب</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            {/* Charts Section 2: Costs & Performance */}
            <Grid container spacing={3}>
                {/* Monthly Costs (Bar Chart) */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 3, borderRadius: '24px', height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>تحليل التكاليف</Typography>
                        <Box sx={{ width: '100%', height: 320 }}>
                            {isMounted && (
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={data?.monthlyCosts || []}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => formatNumber(value)} />
                                    <Tooltip 
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '12px' }}
                                    />
                                    <Bar dataKey="cost" fill="#10B981" radius={[4, 4, 0, 0]} name="التكلفة (₪)" barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                            )}
                        </Box>
                    </Paper>
                </Grid>

                {/* Technician Performance (Horizontal Bar or Custom List) */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 3, borderRadius: '24px', height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider', overflowY: 'auto' }}>
                        <Typography variant="h6" fontWeight="bold" mb={3}>أداء الفنيين</Typography>
                        <Stack spacing={2}>
                            {data?.technicianPerformance?.map((tech, index) => (
                                <Box key={index} p={2} borderRadius="16px" bgcolor="background.default" border="1px solid" borderColor="divider">
                                    <Box display="flex" justifyContent="space-between" mb={1}>
                                        <Typography fontWeight="bold">{tech.name}</Typography>
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <CheckCircle fontSize="small" color="primary" sx={{ width: 16 }} />
                                            <Typography variant="body2">{formatNumber(tech.completedTasks)} إنجاز</Typography>
                                        </Box>
                                    </Box>
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <LinearProgress 
                                            variant="determinate" 
                                            value={((Number(tech.averageRating) || 0) / 5) * 100} // Fixed arithmetic issue by ensuring number
                                            sx={{ flexGrow: 1, height: 8, borderRadius: 4, bgcolor: 'divider' }} 
                                        />
                                        <Typography variant="body2" fontWeight="bold" color="text.secondary">{formatNumber(Number((Number(tech.averageRating) || 0).toFixed(1)))}/5.0</Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>
            </PageTransition>
        </PageContainer>
    );
};

export default Analytics;
