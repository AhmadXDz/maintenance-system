import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    TextField,
    InputAdornment,
    Button,
    Popover,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Grid,
    useMediaQuery,
    useTheme,
    Stack,
    Skeleton,
    Avatar,
    Divider,
} from '@mui/material';
import {
    Search,
    FiberManualRecord,
    Assignment,
    Add,
    TuneRounded,
    Close,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/layout/PageContainer';
import SectionCard from '../components/ui/SectionCard';
import PageTransition from '../components/common/PageTransition';
import { requestService, type Request } from '../services/requestService';
import { formatDate } from '../utils/formatUtils';
import { colors } from '../theme';

// ── Status config ──────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; color: string; bg: string; border: string; dot: string }> = {
    NEW:         { label: 'جديد',        color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE', dot: '#3B82F6' },
    IN_PROGRESS: { label: 'قيد التنفيذ', color: '#92400E', bg: '#FFFBEB', border: '#FDE68A', dot: '#F59E0B' },
    COMPLETED:   { label: 'مكتمل',       color: '#15803D', bg: '#F0FDF4', border: '#BBF7D0', dot: '#22C55E' },
    CANCELLED:   { label: 'ملغي',        color: '#6B7280', bg: '#F9FAFB', border: '#E5E7EB', dot: '#9CA3AF' },
    PENDING:     { label: 'معلّق',        color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', dot: '#8B5CF6' },
};

const PRIORITY_MAP: Record<string, { label: string; color: string; bg: string; dot: string }> = {
    LOW:    { label: 'منخفض', color: '#15803D', bg: '#DCFCE7', dot: '#16A34A' },
    MEDIUM: { label: 'متوسط', color: '#92400E', bg: '#FEF3C7', dot: '#D97706' },
    HIGH:   { label: 'عالٍ',  color: '#C2410C', bg: '#FFEDD5', dot: '#EA580C' },
    URGENT: { label: 'عاجل',  color: '#9F1239', bg: '#FFF1F2', dot: '#E11D48' },
};

const getStatus  = (s: string) => STATUS_MAP[s]   || { label: s,  color: '#64748B', bg: '#F8FAFC', border: '#E2E8F0', dot: '#94A3B8' };
const getPriority = (p: string) => PRIORITY_MAP[p] || null;
const getInitials = (name: string = '') => {
    const p = name.trim().split(' ');
    return p.length >= 2 ? p[0][0] + p[1][0] : (p[0]?.[0] ?? '؟');
};

// ── StatusChip ─────────────────────────────────────────────────
const StatusChip = ({ status }: { status: string }) => {
    const s = getStatus(status);
    return (
        <Chip
            label={
                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                    <FiberManualRecord sx={{ fontSize: '7px', color: s.dot }} />
                    {s.label}
                </Box>
            }
            size="small"
            sx={{
                bgcolor: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                fontFamily: "'Tajawal', sans-serif",
                fontWeight: 700,
                fontSize: '0.73rem',
                height: 24,
                borderRadius: '6px',
                '& .MuiChip-label': { px: 1, display: 'flex', alignItems: 'center' },
            }}
        />
    );
};

// ── PriorityChip ───────────────────────────────────────────────
const PriorityChip = ({ priority }: { priority: string }) => {
    const p = getPriority(priority);
    if (!p) return null;
    return (
        <Box
            component="span"
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                px: 0.85,
                py: 0.2,
                borderRadius: '5px',
                bgcolor: p.bg,
                fontFamily: "'Tajawal', sans-serif",
                fontSize: '0.7rem',
                fontWeight: 700,
                color: p.color,
                whiteSpace: 'nowrap',
            }}
        >
            <FiberManualRecord sx={{ fontSize: 5, color: p.dot }} />
            {p.label}
        </Box>
    );
};

// ── Main Component ─────────────────────────────────────────────
const RequestsList = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [requests, setRequests] = useState<Request[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const data = await requestService.getAllRequests({ limit: 50 });
                setRequests(data.requests || []);
            } catch (error) {
                console.error('Failed to fetch requests', error);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const filteredRequests = requests.filter(req => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
            req.title.toLowerCase().includes(q) ||
            req.requestNumber.includes(q) ||
            req.location.toLowerCase().includes(q);
        const matchesStatus   = statusFilter   === 'ALL' || req.status   === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || req.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const hasFilters = statusFilter !== 'ALL' || priorityFilter !== 'ALL';

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>

                {/* ── Page Header ── */}
                <Box mb={4} sx={{
                    background: 'linear-gradient(135deg, #042b50 0%, #0A5491 50%, #1a80d4 100%)',
                    borderRadius: '20px',
                    p: { xs: 3, sm: 4 },
                    boxShadow: '0 10px 36px rgba(15,111,191,0.28)',
                    position: 'relative', overflow: 'hidden',
                }}>
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '50px 50px' }} />
                    <Box display="flex" alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
                        <Box display="flex" alignItems="center" gap={2.5}>
                            <Box sx={{ width: 52, height: 52, borderRadius: '14px', flexShrink: 0, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.15)', '& svg': { color: 'white', fontSize: 28 } }}>
                                <Assignment />
                            </Box>
                            <Box>
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: { xs: '1.35rem', sm: '1.7rem' }, color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                                    طلبات الصيانة
                                </Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>
                                    إدارة ومتابعة كافة طلبات الصيانة المضافة للنظام
                                </Typography>
                            </Box>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() => navigate('/create-request')}
                            sx={{ bgcolor: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', fontFamily: "'Cairo',sans-serif", fontWeight: 700, borderRadius: '12px', px: 3, py: 1.2, whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' }, boxShadow: 'none' }}
                        >
                            طلب جديد
                        </Button>
                    </Box>
                </Box>

                {/* ── Requests Panel ── */}
                <SectionCard noPadding>
                    {/* Toolbar */}
                    <Box
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2,
                            bgcolor: '#FFFFFF',
                            borderBottom: '1px solid #F1F5F9',
                            display: 'flex',
                            gap: 1.5,
                            alignItems: 'center',
                            flexWrap: 'wrap',
                        }}
                    >
                        <TextField
                            placeholder="بحث برقم الطلب، العنوان، أو الموقع..."
                            size="small"
                            sx={{ flex: 1, minWidth: { xs: '100%', sm: 280 } }}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search sx={{ fontSize: 18, color: '#94A3B8' }} />
                                    </InputAdornment>
                                ),
                                sx: {
                                    bgcolor: '#F8FAFC',
                                    borderRadius: '10px',
                                    fontFamily: "'Tajawal', sans-serif",
                                    '& fieldset': { borderColor: '#E2E8F0' },
                                    '&:hover fieldset': { borderColor: '#CBD5E1' },
                                    '&.Mui-focused fieldset': { borderColor: colors.primary.main },
                                },
                            }}
                        />
                        <Button
                            variant={hasFilters ? 'contained' : 'outlined'}
                            startIcon={<TuneRounded />}
                            onClick={(e) => setFilterAnchorEl(e.currentTarget)}
                            sx={{
                                borderRadius: '10px',
                                fontFamily: "'Cairo', sans-serif",
                                fontWeight: 700,
                                fontSize: '0.82rem',
                                px: 2,
                                background: hasFilters ? colors.gradients.primary : undefined,
                                borderColor: '#E2E8F0',
                                color: hasFilters ? 'white' : '#475569',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {hasFilters ? 'تصفية نشطة' : 'تصفية'}
                        </Button>

                        {/* Results count */}
                        {!loading && (
                            <Typography
                                sx={{
                                    fontFamily: "'Tajawal', sans-serif",
                                    fontSize: '0.78rem',
                                    color: '#94A3B8',
                                    whiteSpace: 'nowrap',
                                    mr: 'auto',
                                }}
                            >
                                {filteredRequests.length} طلب
                            </Typography>
                        )}
                    </Box>

                    {/* Filter Popover */}
                    <Popover
                        open={Boolean(filterAnchorEl)}
                        anchorEl={filterAnchorEl}
                        onClose={() => setFilterAnchorEl(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        PaperProps={{
                            sx: {
                                borderRadius: '14px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 8px 32px rgba(15,23,42,0.1)',
                                mt: 1,
                            },
                        }}
                    >
                        <Box p={2.5} width={280}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography sx={{ fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                                    تصفية الطلبات
                                </Typography>
                                <Box
                                    component="span"
                                    onClick={() => setFilterAnchorEl(null)}
                                    sx={{ cursor: 'pointer', color: '#94A3B8', display: 'flex', '&:hover': { color: '#475569' } }}
                                >
                                    <Close fontSize="small" />
                                </Box>
                            </Box>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12 }}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel sx={{ fontFamily: "'Tajawal', sans-serif" }}>الحالة</InputLabel>
                                        <Select
                                            value={statusFilter}
                                            label="الحالة"
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                            sx={{ fontFamily: "'Tajawal', sans-serif", borderRadius: '8px' }}
                                        >
                                            <MenuItem value="ALL">الكل</MenuItem>
                                            <MenuItem value="NEW">جديد</MenuItem>
                                            <MenuItem value="IN_PROGRESS">قيد التنفيذ</MenuItem>
                                            <MenuItem value="COMPLETED">مكتمل</MenuItem>
                                            <MenuItem value="CANCELLED">ملغي</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel sx={{ fontFamily: "'Tajawal', sans-serif" }}>الأولوية</InputLabel>
                                        <Select
                                            value={priorityFilter}
                                            label="الأولوية"
                                            onChange={(e) => setPriorityFilter(e.target.value)}
                                            sx={{ fontFamily: "'Tajawal', sans-serif", borderRadius: '8px' }}
                                        >
                                            <MenuItem value="ALL">الكل</MenuItem>
                                            <MenuItem value="URGENT">عاجل</MenuItem>
                                            <MenuItem value="HIGH">عالٍ</MenuItem>
                                            <MenuItem value="MEDIUM">متوسط</MenuItem>
                                            <MenuItem value="LOW">منخفض</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                {hasFilters && (
                                    <Grid size={{ xs: 12 }}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            onClick={() => { setStatusFilter('ALL'); setPriorityFilter('ALL'); }}
                                            sx={{ borderRadius: '8px', fontFamily: "'Cairo', sans-serif", borderColor: '#E2E8F0', color: '#64748B' }}
                                        >
                                            إعادة تعيين التصفية
                                        </Button>
                                    </Grid>
                                )}
                            </Grid>
                        </Box>
                    </Popover>

                    {/* ── Content: Table (desktop) / Cards (mobile) ── */}
                    {isMobile ? (
                        // Mobile Card List
                        <Box>
                            {loading ? (
                                <Stack spacing={0} divider={<Divider />}>
                                    {[...Array(4)].map((_, i) => (
                                        <Box key={i} px={2} py={2}>
                                            <Skeleton variant="text" width="60%" height={22} />
                                            <Skeleton variant="text" width="40%" height={18} sx={{ mt: 0.5 }} />
                                            <Box display="flex" gap={1} mt={1}>
                                                <Skeleton variant="rounded" width={64} height={22} />
                                                <Skeleton variant="rounded" width={54} height={22} />
                                            </Box>
                                        </Box>
                                    ))}
                                </Stack>
                            ) : filteredRequests.length === 0 ? (
                                <Box textAlign="center" py={8}>
                                    <Typography sx={{ fontFamily: "'Tajawal', sans-serif", color: '#94A3B8' }}>
                                        لا توجد طلبات مطابقة
                                    </Typography>
                                </Box>
                            ) : (
                                <Stack spacing={0} divider={<Divider sx={{ borderColor: '#F1F5F9' }} />}>
                                    {filteredRequests.map((req) => (
                                        <Box
                                            key={req.id}
                                            onClick={() => navigate(`/requests/${req.id}`)}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: 1.5,
                                                px: 2,
                                                py: 1.75,
                                                cursor: 'pointer',
                                                '&:hover': { bgcolor: '#F8FAFC' },
                                            }}
                                        >
                                            <Avatar
                                                sx={{
                                                    width: 32,
                                                    height: 32,
                                                    fontSize: '0.72rem',
                                                    fontWeight: 700,
                                                    fontFamily: "'Cairo', sans-serif",
                                                    bgcolor: '#EFF6FF',
                                                    color: colors.primary.dark,
                                                    border: '1px solid #DBEAFE',
                                                    flexShrink: 0,
                                                    mt: 0.2,
                                                }}
                                            >
                                                {getInitials(req.requester?.fullName || '')}
                                            </Avatar>
                                            <Box flex={1} minWidth={0}>
                                                <Box display="flex" alignItems="center" gap={0.75} mb={0.35} flexWrap="nowrap">
                                                    <Typography
                                                        noWrap
                                                        sx={{
                                                            fontFamily: "'Cairo', sans-serif",
                                                            fontWeight: 700,
                                                            fontSize: '0.88rem',
                                                            color: '#0F172A',
                                                            flex: 1,
                                                            minWidth: 0,
                                                        }}
                                                    >
                                                        {req.title}
                                                    </Typography>
                                                    <PriorityChip priority={req.priority} />
                                                </Box>
                                                <Box display="flex" alignItems="center" gap={0.75} mb={0.25}>
                                                    <Typography noWrap sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.74rem', color: '#64748B' }}>
                                                        {req.location}{req.department && ` · ${req.department}`}
                                                    </Typography>
                                                </Box>
                                                <Typography sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.7rem', color: '#94A3B8' }}>
                                                    {req.requester?.fullName || 'غير معروف'}
                                                </Typography>
                                            </Box>
                                            <Box display="flex" flexDirection="column" alignItems="flex-end" gap={0.6} flexShrink={0}>
                                                <StatusChip status={req.status} />
                                                <Typography sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.68rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                                                    {formatDate(req.createdAt)}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                        </Box>
                    ) : (
                        // Desktop Table
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                        {['رقم الطلب', 'العنوان', 'الموقع / القسم', 'مقدّم الطلب', 'الحالة', 'الأولوية', 'التاريخ'].map((h) => (
                                            <TableCell
                                                key={h}
                                                sx={{
                                                    fontFamily: "'Cairo', sans-serif",
                                                    fontWeight: 700,
                                                    fontSize: '0.78rem',
                                                    color: '#475569',
                                                    borderBottom: '1px solid #E2E8F0',
                                                    py: 1.5,
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {h}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {loading ? (
                                        [...Array(6)].map((_, i) => (
                                            <TableRow key={i}>
                                                {[80, 200, 120, 100, 80, 64, 90].map((w, j) => (
                                                    <TableCell key={j}>
                                                        <Skeleton variant={j >= 4 && j <= 5 ? 'rounded' : 'text'} width={w} height={j >= 4 && j <= 5 ? 22 : 18} />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : filteredRequests.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                                <Typography sx={{ fontFamily: "'Tajawal', sans-serif", color: '#94A3B8' }}>
                                                    لا توجد طلبات مطابقة
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredRequests.map((req) => (
                                            <TableRow
                                                key={req.id}
                                                hover
                                                onClick={() => navigate(`/requests/${req.id}`)}
                                                sx={{
                                                    cursor: 'pointer',
                                                    borderBottom: '1px solid #F8FAFC',
                                                    '&:hover': { bgcolor: '#F8FAFC' },
                                                    '&:last-child td': { border: 0 },
                                                }}
                                            >
                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            fontFamily: "'Cairo', sans-serif",
                                                            fontWeight: 700,
                                                            fontSize: '0.75rem',
                                                            color: '#94A3B8',
                                                            bgcolor: '#F8FAFC',
                                                            border: '1px solid #E2E8F0',
                                                            px: 0.75,
                                                            py: 0.1,
                                                            borderRadius: '4px',
                                                            display: 'inline-block',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        #{req.requestNumber}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ maxWidth: 300 }}>
                                                    <Typography
                                                        noWrap
                                                        sx={{
                                                            fontFamily: "'Cairo', sans-serif",
                                                            fontWeight: 700,
                                                            fontSize: '0.88rem',
                                                            color: '#0F172A',
                                                        }}
                                                    >
                                                        {req.title}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography noWrap sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.82rem', color: '#475569' }}>
                                                        {req.location}{req.department && ` · ${req.department}`}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography noWrap sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.82rem', color: '#64748B' }}>
                                                        {req.requester?.fullName || '—'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <StatusChip status={req.status} />
                                                </TableCell>
                                                <TableCell>
                                                    <PriorityChip priority={req.priority} />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.78rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>
                                                        {formatDate(req.createdAt)}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </SectionCard>
            </PageTransition>
        </PageContainer>
    );
};

export default RequestsList;
