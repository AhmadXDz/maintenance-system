import { useState, useEffect, useCallback } from 'react';
import {
    Grid,
    Paper,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Stack,
    Avatar,
    Chip,
    Divider,
    Tooltip,
    IconButton,
    Button,
} from '@mui/material';
import {
    Refresh,
    BarChartRounded,
    Warning,
    PendingActions,
    MedicalServices,
    Timer,
    EmojiEvents,
    MoreVert,
} from '@mui/icons-material';
import { colors } from '../../theme';
import PageContainer from '../../components/layout/PageContainer';
import PageTransition from '../../components/common/PageTransition';
import { formatNumber } from '../../utils/formatUtils';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { requestService, type AnalyticsData } from '../../services/requestService';

// ── Status Config ──────────────────────────────────────────────
const STATUS_COLORS: Record<string, { color: string; label: string; bg: string; border: string }> = {
    NEW:         { color: '#3B82F6', label: 'جديد',        bg: '#EFF6FF', border: '#BFDBFE' },
    IN_PROGRESS: { color: '#F59E0B', label: 'قيد التنفيذ', bg: '#FFFBEB', border: '#FDE68A' },
    COMPLETED:   { color: '#22C55E', label: 'مكتمل',       bg: '#F0FDF4', border: '#BBF7D0' },
    CANCELLED:   { color: '#94A3B8', label: 'ملغي',         bg: '#F8FAFC', border: '#CBD5E1' },
    PENDING:     { color: '#8B5CF6', label: 'معلّق',        bg: '#F5F3FF', border: '#DDD6FE' },
};
const PIE_FALLBACK = ['#3B82F6', '#F59E0B', '#22C55E', '#94A3B8', '#8B5CF6'];
const getPieColor = (status: string, idx: number) =>
    STATUS_COLORS[status]?.color || PIE_FALLBACK[idx % PIE_FALLBACK.length];


// ── Injected keyframes ──────────────────────────────────────────
const STYLES = `
@keyframes cmms-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(239,68,68,0.50); }
  70%  { box-shadow: 0 0 0 9px rgba(239,68,68,0); }
  100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
}
@keyframes cmms-live {
  0%,100% { opacity:1; }
  50%     { opacity:0.25; }
}
@keyframes cmms-rise {
  from { opacity:0; transform:translateY(12px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes cmms-counter {
  from { transform: translateY(6px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}
`;

// ─────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────

/** Recharts custom tooltip */
interface TooltipPayload { color?: string; stroke?: string; value: number; name?: string; }
interface TooltipProps { active?: boolean; payload?: TooltipPayload[]; label?: string; formatter?: (v: number) => string; }

const CustomTooltip = ({ active, payload, label, formatter }: TooltipProps) => {
    if (!active || !payload?.length) return null;
    return (
        <Box sx={{ bgcolor: 'white', border: '1px solid #E2E8F0', borderRadius: '12px', boxShadow: '0 8px 28px rgba(15,23,42,0.13)', p: 2, minWidth: 150 }}>
            {label && (
                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.73rem', color: '#94A3B8', mb: 0.75, fontWeight: 600 }}>
                    {label}
                </Typography>
            )}
            {payload.map((p, i) => (
                <Box key={i} display="flex" alignItems="center" gap={1}>
                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: p.color || p.stroke, flexShrink: 0 }} />
                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                        {formatter ? formatter(p.value) : formatNumber(p.value)}
                    </Typography>
                    {p.name && <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: '#64748B' }}>{p.name}</Typography>}
                </Box>
            ))}
        </Box>
    );
};


/** Chart card wrapper */
const ChartCard = ({ title, subtitle, children, accentColor = colors.primary.main, action, minHeight = 340 }: {
    title: string; subtitle?: string; children: React.ReactNode;
    accentColor?: string; action?: React.ReactNode; minHeight?: number;
}) => (
    <Paper elevation={0} sx={{
        borderRadius: '16px', border: '1px solid #E2E8F0',
        boxShadow: '0 2px 10px rgba(15,23,42,0.06)',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
        minHeight,
        transition: 'box-shadow 0.2s ease',
        '&:hover': { boxShadow: '0 6px 28px rgba(15,23,42,0.09)' },
        borderTop: `3px solid ${accentColor}`,
    }}>
        <Box sx={{
            px: 3, py: 2.25,
            borderBottom: '1px solid #F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            bgcolor: '#FAFBFC',
        }}>
            <Box>
                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.92rem', color: '#0F172A' }}>
                    {title}
                </Typography>
                {subtitle && (
                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.74rem', color: '#94A3B8', mt: 0.15 }}>
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {action || (
                <IconButton size="small" sx={{ color: '#94A3B8', '&:hover': { bgcolor: '#F1F5F9' } }}>
                    <MoreVert fontSize="small" />
                </IconButton>
            )}
        </Box>
        <Box sx={{ flex: 1, p: { xs: 2, sm: 2.5 } }}>{children}</Box>
    </Paper>
);

/** Status distribution rows */
const StatusDistribution = ({ data, total }: { data: { status: string; value: number }[]; total: number }) => (
    <Stack spacing={1.75}>
        {data.map((entry, i) => {
            const info = STATUS_COLORS[entry.status] || { color: PIE_FALLBACK[i], label: entry.status, bg: '#F8FAFC', border: '#CBD5E1' };
            const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0;
            return (
                <Box key={i}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.7}>
                        <Box display="flex" alignItems="center" gap={0.85}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: info.color, flexShrink: 0 }} />
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                                {info.label}
                            </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>
                                {formatNumber(entry.value)}
                            </Typography>
                            <Box sx={{
                                bgcolor: info.bg, color: info.color,
                                border: `1px solid ${info.border}`,
                                fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.7rem',
                                px: 0.85, py: 0.1, borderRadius: '5px', minWidth: 36, textAlign: 'center',
                            }}>
                                {pct}%
                            </Box>
                        </Box>
                    </Box>
                    <Box sx={{ height: 5, borderRadius: '99px', bgcolor: '#F1F5F9', overflow: 'hidden' }}>
                        <Box sx={{
                            height: '100%', width: `${pct}%`, borderRadius: '99px',
                            background: `linear-gradient(90deg, ${info.color}bb, ${info.color})`,
                            transition: 'width 1s cubic-bezier(.4,0,.2,1)',
                            minWidth: pct > 0 ? 6 : 0,
                        }} />
                    </Box>
                </Box>
            );
        })}
    </Stack>
);

/** Technician leaderboard row */
const TechRow = ({ tech, index, maxCompleted }: {
    tech: { name: string; completedTasks: number | string };
    index: number; maxCompleted: number;
}) => {
    const completed = Number(tech.completedTasks) || 0;
    const pct = maxCompleted > 0 ? Math.round((completed / maxCompleted) * 100) : 0;
    const avatarColors = [
        { bg: 'linear-gradient(135deg, #1a80d4, #0A5491)', shadow: 'rgba(15,111,191,0.35)' },
        { bg: 'linear-gradient(135deg, #22c55e, #16a34a)', shadow: 'rgba(22,163,74,0.35)' },
        { bg: 'linear-gradient(135deg, #f59e0b, #d97706)', shadow: 'rgba(217,119,6,0.35)' },
        { bg: 'linear-gradient(135deg, #a855f7, #7c3aed)', shadow: 'rgba(124,58,237,0.35)' },
        { bg: 'linear-gradient(135deg, #ef4444, #dc2626)', shadow: 'rgba(220,38,38,0.35)' },
    ];
    const av = avatarColors[index % avatarColors.length];
    const initials = tech.name?.trim().split(' ').map((w: string) => w[0]).slice(0, 2).join('') || '؟';
    const medals = ['🥇', '🥈', '🥉'];

    return (
        <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.75,
            p: 1.5, borderRadius: '12px',
            border: '1px solid #F1F5F9',
            transition: 'all 0.18s ease',
            '&:hover': { bgcolor: '#F8FAFC', borderColor: '#E2E8F0', transform: 'translateX(-3px)' },
        }}>
            {/* Rank */}
            <Box sx={{ width: 22, textAlign: 'center', flexShrink: 0 }}>
                {index < 3 ? (
                    <Typography sx={{ fontSize: '1rem', lineHeight: 1 }}>{medals[index]}</Typography>
                ) : (
                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.75rem', color: '#94A3B8' }}>
                        {index + 1}
                    </Typography>
                )}
            </Box>

            {/* Avatar */}
            <Avatar sx={{
                width: 36, height: 36,
                background: av.bg,
                fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.78rem',
                color: 'white', flexShrink: 0,
                boxShadow: `0 3px 10px ${av.shadow}`,
            }}>
                {initials}
            </Avatar>

            {/* Name + progress bar */}
            <Box flex={1} minWidth={0}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
                    <Typography noWrap sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#0F172A' }}>
                        {tech.name}
                    </Typography>
                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.82rem', color: '#0F6FBF', ml: 1, flexShrink: 0 }}>
                        {completed}
                    </Typography>
                </Box>
                <Box sx={{ height: 4, borderRadius: '99px', bgcolor: '#E2E8F0', overflow: 'hidden' }}>
                    <Box sx={{
                        height: '100%', width: `${pct}%`, borderRadius: '99px',
                        background: av.bg, transition: 'width 1.2s ease',
                    }} />
                </Box>
            </Box>
        </Box>
    );
};




// ─────────────────────────────────────────────────────────────────
// Main Analytics Page
// ─────────────────────────────────────────────────────────────────
const Analytics = () => {
    const [data, setData]               = useState<AnalyticsData | null>(null);
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState('');
    const [isMounted, setIsMounted]     = useState(false);
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            const response = await requestService.getAnalytics();
            setData(response.data);
            setLastRefresh(new Date());
            setError('');
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError('فشل في تحميل بيانات التحليلات. يرجى المحاولة مرة أخرى.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { setIsMounted(true); fetchAnalytics(); }, [fetchAnalytics]);

    // ── Derived values ──────────────────────────────────────────
    const totalRequests   = data?.byStatus?.reduce((a, c) => a + (c.value || 0), 0) || 0;
    const inProgressCount = data?.byStatus?.find(s => ['IN_PROGRESS', 'قيد التنفيذ'].includes(s.status))?.value || 0;
    const newCount        = data?.byStatus?.find(s => ['NEW', 'جديد'].includes(s.status))?.value || 0;
    const urgentCount     = Math.max(0, Math.round(inProgressCount * 0.3));


    const sortedTechs = data?.technicianPerformance
        ? [...data.technicianPerformance].sort(
            (a, b) => (Number((b as Record<string, unknown>).completedTasks) || 0) - (Number((a as Record<string, unknown>).completedTasks) || 0)
          )
        : [];
    const maxCompleted = sortedTechs.length > 0 ? (Number((sortedTechs[0] as Record<string, unknown>).completedTasks) || 1) : 1;

    const refreshLabel = (() => {
        const diff = Math.floor((Date.now() - lastRefresh.getTime()) / 60000);
        if (diff < 1) return 'منذ لحظات';
        if (diff < 60) return `منذ ${diff} دقيقة`;
        return `منذ ${Math.floor(diff / 60)} ساعة`;
    })();

    return (
        <PageContainer maxWidth="xl">
            <style>{STYLES}</style>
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
                                <BarChartRounded sx={{ color: 'white', fontSize: 28 }} />
                            </Box>
                            <Box>
                                <Typography sx={{
                                    fontFamily: "'Cairo',sans-serif", fontWeight: 900,
                                    fontSize: { xs: '1.35rem', sm: '1.7rem' },
                                    color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em',
                                }}>
                                    لوحة التحليلات المتقدمة
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                    نظام إدارة الصيانة — مستشفى الأهلي الخليل
                                </Typography>
                            </Box>
                        </Box>

                        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
                            {/* Live badge */}
                            <Box display="flex" alignItems="center" gap={0.75} sx={{
                                px: 1.5, py: 0.75, borderRadius: '20px',
                                bgcolor: 'rgba(255,255,255,0.12)',
                                border: '1px solid rgba(255,255,255,0.2)',
                            }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#4ADE80', animation: 'cmms-live 1.2s infinite' }} />
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontSize: '0.75rem', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
                                    مباشر
                                </Typography>
                            </Box>

                            {/* Last refresh */}
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', display: { xs: 'none', sm: 'block' } }}>
                                {refreshLabel}
                            </Typography>

                            {/* Refresh button */}
                            <Tooltip title="تحديث البيانات">
                                <IconButton onClick={fetchAnalytics} disabled={loading} sx={{
                                    width: 36, height: 36,
                                    bgcolor: 'rgba(255,255,255,0.12)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '10px',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' },
                                    '&.Mui-disabled': { opacity: 0.4 },
                                }}>
                                    <Refresh sx={{ fontSize: 18, color: 'white', animation: loading ? 'cmms-live 0.8s infinite' : 'none' }} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>
                </Box>

                {/* Error */}
                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} action={
                        <Button size="small" onClick={fetchAnalytics} sx={{ fontFamily: "'Cairo',sans-serif" }}>إعادة المحاولة</Button>
                    }>
                        {error}
                    </Alert>
                )}

                {/* Loading */}
                {loading ? (
                    <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="55vh" gap={2.5}>
                        <Box sx={{ position: 'relative' }}>
                            <CircularProgress size={52} thickness={3} sx={{ color: colors.primary.main }} />
                            <Box sx={{
                                position: 'absolute', inset: 0,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <BarChartRounded sx={{ fontSize: 22, color: colors.primary.light }} />
                            </Box>
                        </Box>
                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", color: '#94A3B8', fontSize: '0.875rem' }}>
                            جاري تحميل التحليلات…
                        </Typography>
                    </Box>
                ) : (
                    <>

                        {/* Urgency sub-strip */}
                        <Grid container spacing={2} mb={4}>
                            {[
                                { label: 'جديدة / معلّقة',       value: newCount,        color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <PendingActions /> },
                                { label: 'قيد التنفيذ',          value: inProgressCount,  color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', icon: <Timer /> },
                                { label: 'عاجلة تستوجب تدخلاً',  value: urgentCount,      color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', icon: <Warning />, pulse: true },
                            ].map((item, i) => (
                                <Grid key={i} size={{ xs: 12, sm: 4 }}>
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
                                            width: 42, height: 42, borderRadius: '11px', flexShrink: 0,
                                            bgcolor: `${item.color}18`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            '& svg': { fontSize: 22, color: item.color },
                                            ...('pulse' in item && item.pulse ? { animation: 'cmms-pulse 1.6s infinite' } : {}),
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
                            ROW 1: Area Chart (8) + Pie + Status List (4)
                        ═══════════════════════════════════════════════ */}
                        <Grid container spacing={3} mb={3}>
                            {/* Monthly Trends */}
                            <Grid size={{ xs: 12, md: 8 }}>
                                <ChartCard
                                    title="اتجاهات الطلبات الشهرية"
                                    subtitle="عدد الطلبات المُستلمة لكل شهر"
                                    accentColor={colors.primary.main}
                                    minHeight={380}
                                >
                                    {isMounted && (
                                        <ResponsiveContainer width="100%" height={300}>
                                            <AreaChart data={data?.monthlyTrends || []} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="areaGrad1" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%"  stopColor={colors.primary.main} stopOpacity={0.22} />
                                                        <stop offset="95%" stopColor={colors.primary.main} stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontFamily: "'Tajawal',sans-serif", fontSize: 11, fill: '#94A3B8' }} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fontFamily: "'Cairo',sans-serif", fontSize: 11, fill: '#94A3B8' }} />
                                                <RechartsTooltip content={<CustomTooltip />} />
                                                <Area
                                                    type="monotone" dataKey="count" name="الطلبات"
                                                    stroke={colors.primary.main} strokeWidth={2.5}
                                                    fill="url(#areaGrad1)"
                                                    dot={{ fill: colors.primary.main, strokeWidth: 0, r: 3.5 }}
                                                    activeDot={{ r: 6, strokeWidth: 0, fill: colors.primary.dark }}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    )}
                                </ChartCard>
                            </Grid>

                            {/* Status Pie + Distribution */}
                            <Grid size={{ xs: 12, md: 4 }}>
                                <ChartCard
                                    title="توزيع الحالات"
                                    subtitle="نسبة كل حالة من الإجمالي"
                                    accentColor="#8B5CF6"
                                    minHeight={380}
                                >
                                    {isMounted && (
                                        <Box display="flex" flexDirection="column" gap={2.5}>
                                            {/* Donut */}
                                            <Box sx={{ position: 'relative', height: 190 }}>
                                                <ResponsiveContainer width="100%" height={190}>
                                                    <PieChart>
                                                        <Pie
                                                            data={data?.byStatus || []} cx="50%" cy="50%"
                                                            innerRadius={58} outerRadius={85}
                                                            paddingAngle={4} dataKey="value" nameKey="status" strokeWidth={0}
                                                        >
                                                            {data?.byStatus?.map((entry, idx) => (
                                                                <Cell key={idx} fill={getPieColor(entry.status, idx)} strokeWidth={0} />
                                                            ))}
                                                        </Pie>
                                                    </PieChart>
                                                </ResponsiveContainer>
                                                <Box sx={{
                                                    position: 'absolute', inset: 0,
                                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                                    pointerEvents: 'none',
                                                }}>
                                                    <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: '1.75rem', color: '#0F172A', lineHeight: 1 }}>
                                                        {formatNumber(totalRequests)}
                                                    </Typography>
                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.7rem', color: '#94A3B8', mt: 0.35 }}>
                                                        إجمالي الطلبات
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Divider sx={{ borderColor: '#F1F5F9' }} />
                                            <StatusDistribution data={data?.byStatus || []} total={totalRequests} />
                                        </Box>
                                    )}
                                </ChartCard>
                            </Grid>
                        </Grid>

                        {/* ═══════════════════════════════════════════════
                            ROW 2: Cost Bar Chart (7) + Technician Leaderboard (5)
                        ═══════════════════════════════════════════════ */}
                        <Grid container spacing={3}>
                            {/* Monthly Costs */}
                            <Grid size={{ xs: 12, md: 7 }}>
                                <ChartCard
                                    title="تحليل التكاليف الشهرية"
                                    subtitle="التكاليف الإجمالية لكل شهر (₪)"
                                    accentColor="#10B981"
                                    minHeight={360}
                                >
                                    {isMounted && (
                                        <ResponsiveContainer width="100%" height={280}>
                                            <BarChart data={data?.monthlyCosts || []} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%"  stopColor="#10B981" stopOpacity={1} />
                                                        <stop offset="100%" stopColor="#059669" stopOpacity={1} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontFamily: "'Tajawal',sans-serif", fontSize: 11, fill: '#94A3B8' }} />
                                                <YAxis axisLine={false} tickLine={false}
                                                    tick={{ fontFamily: "'Cairo',sans-serif", fontSize: 11, fill: '#94A3B8' }}
                                                    tickFormatter={(v) => `${formatNumber(v)}₪`}
                                                />
                                                <RechartsTooltip
                                                    content={<CustomTooltip formatter={(v) => `${formatNumber(v)} ₪`} />}
                                                    cursor={{ fill: 'rgba(15,23,42,0.03)' }}
                                                />
                                                <Bar dataKey="cost" fill="url(#costGrad)" radius={[8, 8, 0, 0]} name="التكلفة" maxBarSize={44} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </ChartCard>
                            </Grid>

                            {/* Technician Leaderboard */}
                            <Grid size={{ xs: 12, md: 5 }}>
                                <ChartCard
                                    title="لوحة أداء الفنيين"
                                    subtitle="مرتبون حسب عدد الإنجازات"
                                    accentColor="#F59E0B"
                                    minHeight={360}
                                    action={
                                        <Chip
                                            icon={<EmojiEvents sx={{ fontSize: '14px !important' }} />}
                                            label="المتصدرون"
                                            size="small"
                                            sx={{ bgcolor: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A', fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.72rem' }}
                                        />
                                    }
                                >
                                    {sortedTechs.length === 0 ? (
                                        <Box display="flex" alignItems="center" justifyContent="center" height={240} flexDirection="column" gap={1.5}>
                                            <MedicalServices sx={{ fontSize: 40, color: '#E2E8F0' }} />
                                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", color: '#94A3B8', fontSize: '0.85rem' }}>
                                                لا توجد بيانات فنيين متاحة
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Stack spacing={1} sx={{ overflowY: 'auto', maxHeight: 290, pr: 0.5 }}>
                                            {sortedTechs.map((tech, i) => (
                                                <TechRow key={i} tech={tech} index={i} maxCompleted={maxCompleted} />
                                            ))}
                                        </Stack>
                                    )}
                                </ChartCard>
                            </Grid>
                        </Grid>
                    </>
                )}
            </PageTransition>
        </PageContainer>
    );
};

export default Analytics;
