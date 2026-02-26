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
    TextField,
    Snackbar,
    MenuItem,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    CircularProgress,
    Grid,
    InputAdornment,
    Chip,
    Tooltip,
    Stack,
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    Inventory,
    Build,
    Warning,
    CheckCircle,
    LocalShipping,
    Search,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { sparePartService, type SparePart } from '../../services/sparePartService';
import { useAuthStore } from '../../store/authStore';
import ExportButton from '../../components/common/ExportButton';
import EmptyState from '../../components/common/EmptyState';
import PageContainer from '../../components/layout/PageContainer';
import PageTransition from '../../components/common/PageTransition';
import { formatNumber, formatCurrency } from '../../utils/formatUtils';

const emptyForm: Partial<SparePart> = {
    name: '',
    description: '',
    unit: 'pcs',
    stock: 0,
    minStock: 5,
    cost: 0,
};

const InventoryManagement = () => {
    const { user } = useAuthStore();
    const [parts, setParts]           = useState<SparePart[]>([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData]     = useState<Partial<SparePart>>(emptyForm);
    const [editingId, setEditingId]   = useState<string | null>(null);
    const [saving, setSaving]         = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar]     = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
        open: false, message: '', severity: 'info',
    });

    const fetchParts = async () => {
        try {
            setLoading(true);
            const response = await sparePartService.getAllSpareParts();
            setParts(response.data);
        } catch {
            setError('فشل في تحميل قائمة قطع الغيار');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchParts(); }, []);

    const handleOpenCreate = () => { setEditingId(null); setFormData(emptyForm); setOpenDialog(true); };
    const handleOpenEdit   = (part: SparePart) => { setEditingId(part.id); setFormData({ ...part }); setOpenDialog(true); };

    const handleDelete = async (id: string) => {
        if (!window.confirm('هل أنت متأكد من حذف هذه القطعة؟')) return;
        try {
            await sparePartService.deleteSparePart(id);
            setSnackbar({ open: true, message: 'تم حذف القطعة بنجاح', severity: 'success' });
            fetchParts();
        } catch {
            setSnackbar({ open: true, message: 'فشل في حذف القطعة', severity: 'error' });
        }
    };

    const handleChange = (field: keyof SparePart) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = (field === 'stock' || field === 'minStock' || field === 'cost')
            ? (e.target.value === '' ? '' : Number(e.target.value))
            : e.target.value;
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        if (!formData.name) { setSnackbar({ open: true, message: 'اسم القطعة مطلوب', severity: 'error' }); return; }
        try {
            setSaving(true);
            if (editingId) {
                await sparePartService.updateSparePart(editingId, formData);
                setSnackbar({ open: true, message: 'تم تحديث بيانات القطعة بنجاح', severity: 'success' });
            } else {
                await sparePartService.createSparePart(formData);
                setSnackbar({ open: true, message: 'تم إضافة القطعة بنجاح', severity: 'success' });
            }
            setOpenDialog(false);
            fetchParts();
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'فشل في حفظ البيانات';
            // @ts-expect-error - checking response
            const responseMessage = err?.response?.data?.message;
            setSnackbar({ open: true, message: responseMessage || errorMessage, severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const filteredParts = parts.filter(part =>
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalParts     = parts.length;
    const lowStockCount  = parts.filter(p => p.stock <= p.minStock).length;
    const availableCount = parts.filter(p => p.stock > p.minStock).length;
    const totalValue     = parts.reduce((sum, p) => sum + (p.stock * (p.cost || 0)), 0);

    const statItems = [
        { label: 'إجمالي قطع الغيار',   value: formatNumber(totalParts),     color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE', icon: <Build /> },
        { label: 'بحاجة للتوريد',        value: formatNumber(lowStockCount),  color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', icon: <Warning />, pulse: lowStockCount > 0 },
        { label: 'متوفرة بكميات كافية',  value: formatNumber(availableCount), color: '#22C55E', bg: '#F0FDF4', border: '#BBF7D0', icon: <CheckCircle /> },
        { label: 'قيمة المخزون',         value: formatCurrency(totalValue),   color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A', icon: <LocalShipping /> },
    ];

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>

                {/* Header */}
                <Box mb={4} sx={{
                    background: 'linear-gradient(135deg, #042b50 0%, #0A5491 50%, #1a80d4 100%)',
                    borderRadius: '20px', p: { xs: 3, sm: 4 },
                    boxShadow: '0 10px 36px rgba(15,111,191,0.28)',
                    position: 'relative', overflow: 'hidden',
                }}>
                    {[{ top: -50, right: -50, size: 220, opacity: 0.07 }, { bottom: -70, left: 60, size: 300, opacity: 0.05 }, { top: '30%', right: '25%', size: 160, opacity: 0.04 }].map((c, i) => (
                        <Box key={i} sx={{ position: 'absolute', ...c, width: c.size, height: c.size, borderRadius: '50%', bgcolor: `rgba(255,255,255,${c.opacity})`, pointerEvents: 'none' }} />
                    ))}
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '50px 50px' }} />
                    <Box display="flex" alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} gap={2.5} sx={{ position: 'relative', zIndex: 1 }}>
                        <Box display="flex" alignItems="center" gap={2.5}>
                            <Box sx={{ width: 52, height: 52, borderRadius: '14px', flexShrink: 0, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
                                <Inventory sx={{ color: 'white', fontSize: 28 }} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: { xs: '1.35rem', sm: '1.7rem' }, color: 'white', lineHeight: 1.2, letterSpacing: '-0.02em' }}>إدارة المخزون</Typography>
                                <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', mt: 0.3 }}>متابعة قطع الغيار، الكميات، والتوريد</Typography>
                            </Box>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
                            {user?.role === 'ADMIN' && <ExportButton data={parts} filename="inventory_report" label="تصدير" />}
                            {user?.role === 'ADMIN' && (
                                <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}
                                    sx={{ bgcolor: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', fontFamily: "'Cairo',sans-serif", fontWeight: 700, borderRadius: '12px', px: 3, py: 1.2, whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' }, boxShadow: 'none' }}>
                                    إضافة قطعة
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Box>

                {error && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} onClose={() => setError('')}>{error}</Alert>
                    </motion.div>
                )}

                {/* Stat cards — Admin only */}
                {user?.role === 'ADMIN' && (
                    <Grid container spacing={2.5} mb={3.5}>
                        {statItems.map((item, i) => (
                            <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                                <Paper elevation={0} sx={{
                                    p: { xs: 2, sm: 2.5 }, borderRadius: '14px',
                                    border: `1px solid ${item.border}`, bgcolor: item.bg,
                                    boxShadow: `0 2px 10px ${item.color}12`,
                                    display: 'flex', alignItems: 'center', gap: 2,
                                    transition: 'all 0.2s ease',
                                    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 6px 20px ${item.color}20` },
                                }}>
                                    <Box sx={{
                                        width: 46, height: 46, borderRadius: '12px', flexShrink: 0,
                                        bgcolor: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        '& svg': { fontSize: 24, color: item.color },
                                        ...('pulse' in item && item.pulse ? {
                                            animation: 'inv-pulse 1.6s infinite',
                                            '@keyframes inv-pulse': {
                                                '0%': { boxShadow: `0 0 0 0 ${item.color}80` },
                                                '70%': { boxShadow: `0 0 0 9px ${item.color}00` },
                                                '100%': { boxShadow: `0 0 0 0 ${item.color}00` },
                                            },
                                        } : {}),
                                    }}>
                                        {item.icon}
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 900, fontSize: '1.55rem', color: '#0F172A', lineHeight: 1 }}>{item.value}</Typography>
                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: item.color, fontWeight: 600, mt: 0.2 }}>{item.label}</Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Main table/cards card */}
                <Paper elevation={0} sx={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid #E2E8F0', boxShadow: '0 2px 10px rgba(15,23,42,0.06)', borderTop: '3px solid #10B981' }}>

                    {/* Toolbar */}
                    <Box sx={{ px: 3, py: 2.25, borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#FAFBFC', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                        <Box>
                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>قائمة قطع الغيار</Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.76rem', color: '#94A3B8', mt: 0.1 }}>{formatNumber(filteredParts.length)} قطعة</Typography>
                        </Box>
                        <TextField placeholder="بحث عن قطعة..." size="small" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><Search sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment>,
                                sx: { borderRadius: '10px', bgcolor: 'white', border: '1px solid #E2E8F0', '& fieldset': { border: 'none' }, fontFamily: "'Tajawal',sans-serif" }
                            }}
                            sx={{ width: { xs: '100%', sm: 280 } }}
                        />
                    </Box>

                    {loading ? (
                        <Box p={8} textAlign="center"><CircularProgress size={36} thickness={3} sx={{ color: '#10B981' }} /></Box>
                    ) : filteredParts.length === 0 ? (
                        <Box p={4}>
                            <EmptyState
                                icon={<Inventory sx={{ fontSize: 48, color: 'inherit' }} />}
                                title="لا توجد قطع غيار"
                                description={searchQuery ? 'لا توجد نتائج مطابقة للبحث' : 'يمكنك إضافة قطع غيار جديدة للبدء'}
                                actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة قطعة جديدة' : undefined}
                                onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                            />
                        </Box>
                    ) : (
                        <>
                            {/* ── Mobile cards: xs / sm ── */}
                            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.25, p: 2 }}>
                                {filteredParts.map((part, idx) => {
                                    const isLow = part.stock <= part.minStock;
                                    return (
                                        <motion.div key={part.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}>
                                            <Box sx={{
                                                bgcolor: 'white', borderRadius: '14px',
                                                border: `1px solid ${isLow ? '#FECACA' : '#E2E8F0'}`,
                                                p: 2, transition: 'all 0.2s',
                                                '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.07)' },
                                            }}>
                                                {/* Row 1: icon + name + stock badge */}
                                                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                                                    <Box display="flex" alignItems="center" gap={1.25}>
                                                        <Box sx={{
                                                            width: 34, height: 34, borderRadius: '9px', flexShrink: 0,
                                                            bgcolor: isLow ? '#FEF2F2' : '#F0FDF4',
                                                            border: `1px solid ${isLow ? '#FECACA' : '#BBF7D0'}`,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            '& svg': { fontSize: 17, color: isLow ? '#EF4444' : '#22C55E' },
                                                        }}>
                                                            <Build />
                                                        </Box>
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                                                            {part.name}
                                                        </Typography>
                                                    </Box>
                                                    <Box display="flex" alignItems="center" gap={0.6} sx={{
                                                        px: 1.25, py: 0.4,
                                                        bgcolor: isLow ? '#FEF2F2' : '#F0FDF4',
                                                        border: `1px solid ${isLow ? '#FECACA' : '#BBF7D0'}`,
                                                        borderRadius: '8px',
                                                    }}>
                                                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: isLow ? '#EF4444' : '#22C55E' }} />
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.82rem', color: isLow ? '#EF4444' : '#22C55E' }}>
                                                            {formatNumber(part.stock)}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                {/* Row 2: description */}
                                                {part.description && (
                                                    <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.8rem', color: '#64748B', mb: 1, lineHeight: 1.5 }}>
                                                        {part.description}
                                                    </Typography>
                                                )}

                                                {/* Row 3: unit + price + admin actions */}
                                                <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                                                    <Box display="flex" gap={1} alignItems="center">
                                                        <Chip label={part.unit} size="small"
                                                            sx={{ bgcolor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0', fontFamily: "'Cairo',sans-serif", fontWeight: 600, fontSize: '0.72rem', height: 22 }}
                                                        />
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.82rem', color: '#0F172A' }}>
                                                            {formatCurrency(part.cost || 0)}
                                                        </Typography>
                                                    </Box>
                                                    {user?.role === 'ADMIN' && (
                                                        <Box display="flex" gap={0.75}>
                                                            <Tooltip title="تعديل">
                                                                <IconButton size="small" onClick={() => handleOpenEdit(part)}
                                                                    sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', border: '1px solid #BFDBFE', borderRadius: '8px', width: 30, height: 30, '&:hover': { bgcolor: '#3B82F6', color: 'white' } }}>
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="حذف">
                                                                <IconButton size="small" onClick={() => handleDelete(part.id)}
                                                                    sx={{ bgcolor: '#F8FAFC', color: '#94A3B8', border: '1px solid #E2E8F0', borderRadius: '8px', width: 30, height: 30, '&:hover': { bgcolor: '#EF4444', color: 'white' } }}>
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    )}
                                                </Box>
                                            </Box>
                                        </motion.div>
                                    );
                                })}
                            </Box>

                            {/* ── Desktop table: md+ ── */}
                            <TableContainer sx={{ maxHeight: 560, display: { xs: 'none', md: 'block' } }}>
                                <Table stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            {[
                                                { label: 'اسم القطعة' },
                                                { label: 'الوصف' },
                                                { label: 'الكمية', align: 'center' as const },
                                                { label: 'الوحدة', align: 'center' as const },
                                                { label: 'السعر', align: 'center' as const },
                                                ...(user?.role === 'ADMIN' ? [{ label: 'الإجراءات', align: 'center' as const }] : []),
                                            ].map((h) => (
                                                <TableCell key={h.label} align={h.align}
                                                    sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.82rem', color: '#64748B', bgcolor: '#F8FAFC', borderBottom: '1px solid #F1F5F9', py: 1.75 }}>
                                                    {h.label}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredParts.map((part, idx) => {
                                            const isLow = part.stock <= part.minStock;
                                            return (
                                                <motion.tr key={part.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.025, duration: 0.2 }} style={{ display: 'table-row' }}>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Stack direction="row" alignItems="center" spacing={1.5}>
                                                            <Box sx={{ width: 36, height: 36, borderRadius: '10px', flexShrink: 0, bgcolor: isLow ? '#FEF2F2' : '#F0FDF4', border: `1px solid ${isLow ? '#FECACA' : '#BBF7D0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 18, color: isLow ? '#EF4444' : '#22C55E' } }}>
                                                                <Build />
                                                            </Box>
                                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{part.name}</Typography>
                                                        </Stack>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.85rem', color: '#64748B', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {part.description || '—'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Box display="inline-flex" alignItems="center" gap={0.75} sx={{ px: 1.5, py: 0.5, bgcolor: isLow ? '#FEF2F2' : '#F0FDF4', border: `1px solid ${isLow ? '#FECACA' : '#BBF7D0'}`, borderRadius: '8px' }}>
                                                            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: isLow ? '#EF4444' : '#22C55E', flexShrink: 0 }} />
                                                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '0.85rem', color: isLow ? '#EF4444' : '#22C55E' }}>{formatNumber(part.stock)}</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Chip label={part.unit} size="small" sx={{ bgcolor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0', fontFamily: "'Cairo',sans-serif", fontWeight: 600, fontSize: '0.76rem' }} />
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                        <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>{formatCurrency(part.cost || 0)}</Typography>
                                                    </TableCell>
                                                    {user?.role === 'ADMIN' && (
                                                        <TableCell align="center" sx={{ py: 2, borderBottom: '1px solid #F8FAFC' }}>
                                                            <Box display="flex" justifyContent="center" gap={1}>
                                                                <Tooltip title="تعديل">
                                                                    <IconButton size="small" onClick={() => handleOpenEdit(part)}
                                                                        sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', border: '1px solid #BFDBFE', '&:hover': { bgcolor: '#3B82F6', color: 'white', borderColor: 'transparent' }, borderRadius: '8px' }}>
                                                                        <Edit fontSize="small" />
                                                                    </IconButton>
                                                                </Tooltip>
                                                                <Tooltip title="حذف">
                                                                    <IconButton size="small" onClick={() => handleDelete(part.id)}
                                                                        sx={{ bgcolor: '#F8FAFC', color: '#94A3B8', border: '1px solid #E2E8F0', '&:hover': { bgcolor: '#EF4444', color: 'white', borderColor: 'transparent' }, borderRadius: '8px' }}>
                                                                        <Delete fontSize="small" />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            </Box>
                                                        </TableCell>
                                                    )}
                                                </motion.tr>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </Paper>

                {/* Dialog — إضافة / تعديل قطعة */}
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}>
                    <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{
                            width: 42, height: 42, borderRadius: '12px', flexShrink: 0,
                            background: editingId ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #10B981, #059669)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: editingId ? '0 4px 12px rgba(245,158,11,0.3)' : '0 4px 12px rgba(16,185,129,0.3)',
                        }}>
                            {editingId ? <Edit sx={{ color: 'white', fontSize: 22 }} /> : <Add sx={{ color: 'white', fontSize: 22 }} />}
                        </Box>
                        <Box>
                            <Typography sx={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: '1.1rem', color: '#0F172A' }}>{editingId ? 'تعديل قطعة الغيار' : 'إضافة قطعة جديدة'}</Typography>
                            <Typography sx={{ fontFamily: "'Tajawal',sans-serif", fontSize: '0.78rem', color: '#94A3B8', fontWeight: 500 }}>{editingId ? 'قم بتحديث بيانات القطعة' : 'أدخل بيانات القطعة الجديدة'}</Typography>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <TextField fullWidth label="اسم القطعة *" value={formData.name} onChange={handleChange('name')} InputProps={{ sx: { borderRadius: '12px' } }} />
                            <TextField fullWidth label="الوصف" value={formData.description} onChange={handleChange('description')} multiline rows={2} InputProps={{ sx: { borderRadius: '12px' } }} />
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField fullWidth label="الكمية *" type="number" value={formData.stock} onChange={handleChange('stock')} InputProps={{ sx: { borderRadius: '12px' } }} />
                                <TextField fullWidth label="الحد الأدنى *" type="number" value={formData.minStock} onChange={handleChange('minStock')} helperText="للتنبيه عند انخفاض المخزون" InputProps={{ sx: { borderRadius: '12px' } }} />
                            </Box>
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField fullWidth label="السعر *" type="number" value={formData.cost} onChange={handleChange('cost')}
                                    InputProps={{ endAdornment: <Typography variant="caption" sx={{ ml: 1, color: '#94A3B8' }}>₪</Typography>, sx: { borderRadius: '12px' } }} />
                                <TextField select fullWidth label="الوحدة" value={formData.unit} onChange={handleChange('unit')} InputProps={{ sx: { borderRadius: '12px' } }}>
                                    <MenuItem value="pcs">قطعة (pcs)</MenuItem>
                                    <MenuItem value="kg">كيلوجرام (kg)</MenuItem>
                                    <MenuItem value="m">متر (m)</MenuItem>
                                    <MenuItem value="l">لتر (l)</MenuItem>
                                    <MenuItem value="set">طقم (set)</MenuItem>
                                </TextField>
                            </Box>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ p: 3, gap: 1 }}>
                        <Button onClick={() => setOpenDialog(false)} sx={{ borderRadius: '12px', px: 3, fontWeight: 'bold', fontFamily: "'Cairo',sans-serif", color: '#64748B' }} color="inherit">إلغاء</Button>
                        <Button variant="contained" onClick={handleSave} disabled={saving}
                            sx={{
                                borderRadius: '12px', px: 4, py: 1.1, fontWeight: 700, fontFamily: "'Cairo',sans-serif",
                                background: editingId ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #10B981, #059669)',
                                boxShadow: editingId ? '0 4px 14px rgba(245,158,11,0.35)' : '0 4px 14px rgba(16,185,129,0.35)',
                                '&:hover': { boxShadow: editingId ? '0 6px 20px rgba(245,158,11,0.45)' : '0 6px 20px rgba(16,185,129,0.45)' },
                            }}>
                            {saving ? <CircularProgress size={22} color="inherit" /> : (editingId ? 'حفظ التعديلات' : 'إضافة القطعة')}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar */}
                <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                        {snackbar.message}
                    </Alert>
                </Snackbar>

            </PageTransition>
        </PageContainer>
    );
};

export default InventoryManagement;
