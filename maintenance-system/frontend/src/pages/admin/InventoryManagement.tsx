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
    useMediaQuery,
    useTheme,
    Slide,
    Card,
    CardContent,
    Divider,
    Stack,
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    ArrowForward,
    Inventory,
    Build,
    Warning,
    CheckCircle,
    LocalShipping,
    Search
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { sparePartService, type SparePart } from '../../services/sparePartService';
import { useAuthStore } from '../../store/authStore';
import ExportButton from '../../components/common/ExportButton';
import EmptyState from '../../components/common/EmptyState';
import StatCard from '../../components/common/StatCard';
import PageContainer from '../../components/layout/PageContainer';
import PageTransition from '../../components/common/PageTransition';
import { formatNumber, formatCurrency } from '../../utils/formatUtils';

const emptyForm: Partial<SparePart> = {
    name: '',
    description: '',
    unit: 'pcs',
    stock: 0,
    minStock: 5,
    cost: 0
};

const InventoryManagement = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [parts, setParts] = useState<SparePart[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState<Partial<SparePart>>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' | 'warning' }>({
        open: false,
        message: '',
        severity: 'info',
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

    useEffect(() => {
        fetchParts();
    }, []);

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setOpenDialog(true);
    };

    const handleOpenEdit = (part: SparePart) => {
        setEditingId(part.id);
        setFormData({ ...part });
        setOpenDialog(true);
    };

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
        if (!formData.name) {
            setSnackbar({ open: true, message: 'اسم القطعة مطلوب', severity: 'error' });
            return;
        }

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

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                <Box mb={5} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} gap={3}>
                    <Box display="flex" alignItems="center" gap={2}>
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
                        <Box>
                            <Typography variant="h4" fontWeight="800" gutterBottom sx={{ background: 'linear-gradient(45deg, #059669 30%, #10B981 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 1 }}>
                                إدارة المخزون
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                متابعة قطع الغيار، الكميات، والتوريد
                            </Typography>
                        </Box>
                    </Box>
                    <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                        {user?.role === 'ADMIN' && (
                            <>
                                <ExportButton 
                                    data={parts} 
                                    filename="inventory_report" 
                                    label="تصدير"
                                />
                                <Button
                                    variant="contained"
                                    startIcon={<Add />}
                                    onClick={handleOpenCreate}
                                    sx={{ borderRadius: '12px', px: 3, height: 48, bgcolor: '#059669', '&:hover': { bgcolor: '#047857' } }}
                                >
                                    إضافة قطعة
                                </Button>
                            </>
                        )}
                    </Box>
                </Box>

                {error && (
                     <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    </motion.div>
                )}

                {/* Stats - Only for Admin */}
                {user?.role === 'ADMIN' && (
                    <Grid container spacing={3} mb={5}>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard
                                title="إجمالي قطع الغيار"
                                value={formatNumber(parts.length)}
                                icon={<Build sx={{ fontSize: 32 }} />}
                                color="#3B82F6"
                                loading={loading}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard
                                title="بحاجة للتوريد"
                                value={formatNumber(parts.filter(p => p.stock <= p.minStock).length)}
                                icon={<Warning sx={{ fontSize: 32 }} />}
                                color="#EF4444"
                                loading={loading}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard
                                title="متوفرة"
                                value={formatNumber(parts.filter(p => p.stock > p.minStock).length)}
                                icon={<CheckCircle sx={{ fontSize: 32 }} />}
                                color="#10B981"
                                loading={loading}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <StatCard
                                title="قيمة المخزون"
                                value={formatCurrency(parts.reduce((sum, p) => sum + (p.stock * (p.cost || 0)), 0))}
                                icon={<LocalShipping sx={{ fontSize: 32 }} />}
                                color="#F59E0B"
                                loading={loading}
                            />
                        </Grid>
                    </Grid>
                )}

                <Paper sx={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: '0 4px 24px rgba(0,0,0,0.02)' }}>
                     {/* Toolbar */}
                     <Box p={3} borderBottom="1px solid" borderColor="divider" display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6" fontWeight="bold">قائمة قطع الغيار</Typography>
                        <TextField
                            placeholder="بحث..."
                            size="small"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
                                sx: { borderRadius: '12px', bgcolor: 'background.default', '& fieldset': { border: 'none' } }
                            }}
                            sx={{ width: 300 }}
                        />
                    </Box>

                    {isMobile ? (
                        <Stack spacing={2}>
                            {loading ? (
                                <CircularProgress sx={{ mx: 'auto', my: 4 }} />
                            ) : filteredParts.length === 0 ? (
                                <EmptyState
                                    icon={<Inventory sx={{ fontSize: 48, color: 'inherit' }} />}
                                    title="لا توجد قطع غيار"
                                    description={searchQuery ? "لا توجد نتائج مطابقة للبحث" : "يمكنك إضافة قطع غيار جديدة للبدء"}
                                    actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة قطعة جديدة' : undefined}
                                    onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                                />
                            ) : (
                                filteredParts.map((part) => (
                                    <Card key={part.id} sx={{ borderRadius: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                                        <CardContent sx={{ p: 2 }}>
                                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                                                <Box>
                                                    <Typography variant="subtitle1" fontWeight="800">
                                                        {part.name}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                                                        {part.description || '-'}
                                                    </Typography>
                                                </Box>
                                                <Chip 
                                                    label={formatNumber(part.stock)} 
                                                    color={part.stock <= part.minStock ? 'error' : 'success'}
                                                    variant={part.stock <= part.minStock ? 'filled' : 'outlined'}
                                                    size="small"
                                                    sx={{ fontWeight: 'bold', minWidth: 40, height: 24 }}
                                                />
                                            </Box>
                                            
                                            <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                                                <Chip label={`${part.unit}`} size="small" sx={{ bgcolor: 'action.hover', borderRadius: '8px' }} />
                                                <Chip label={formatCurrency(part.cost || 0)} size="small" variant="outlined" sx={{ borderRadius: '8px', borderColor: 'primary.main', color: 'primary.main', fontWeight: 700 }} />
                                            </Box>

                                            {user?.role === 'ADMIN' && (
                                                <>
                                                    <Divider sx={{ my: 1.5 }} />
                                                    <Box display="flex" justifyContent="flex-end" gap={1}>
                                                        <Button 
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() => handleOpenEdit(part)}
                                                            startIcon={<Edit />}
                                                            sx={{ borderRadius: '10px' }}
                                                        >
                                                            تعديل
                                                        </Button>
                                                        <IconButton 
                                                            size="small"
                                                            onClick={() => handleDelete(part.id)}
                                                            color="error"
                                                            sx={{ bgcolor: 'error.lighter', borderRadius: '10px' }}
                                                        >
                                                            <Delete fontSize="small" />
                                                        </IconButton>
                                                    </Box>
                                                </>
                                            )}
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
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>اسم القطعة</TableCell>
                                        <TableCell sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الوصف</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الكمية المتوفرة</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الوحدة</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>السعر</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: 'background.default' }}>الإجراءات</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                                <CircularProgress size={24} />
                                            </TableCell>
                                        </TableRow>
                                    ) : filteredParts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6}>
                                                <EmptyState
                                                    icon={<Inventory sx={{ fontSize: 48, color: 'inherit' }} />}
                                                    title="لا توجد قطع غيار"
                                                    description={searchQuery ? "لا توجد نتائج مطابقة للبحث" : "يمكنك إضافة قطع غيار جديدة للبدء"}
                                                    actionLabel={!searchQuery && user?.role === 'ADMIN' ? 'إضافة قطعة جديدة' : undefined}
                                                    onAction={!searchQuery && user?.role === 'ADMIN' ? handleOpenCreate : undefined}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredParts.map((part) => (
                                            <TableRow key={part.id} hover sx={{ transition: '0.2s' }}>
                                                <TableCell sx={{ fontWeight: 'bold' }}>{part.name}</TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {part.description || '-'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip 
                                                        label={formatNumber(part.stock)} 
                                                        color={part.stock <= part.minStock ? 'error' : 'success'}
                                                        variant={part.stock <= part.minStock ? 'filled' : 'outlined'}
                                                        size="small"
                                                        sx={{ fontWeight: 'bold', minWidth: 40 }}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip label={part.unit} size="small" sx={{ bgcolor: 'action.hover' }} />
                                                </TableCell>
                                                <TableCell align="center">{formatCurrency(part.cost || 0)}</TableCell>
                                                <TableCell align="center">
                                                    {user?.role === 'ADMIN' && (
                                                        <Box display="flex" justifyContent="center" gap={1} sx={{ whiteSpace: 'nowrap', minWidth: 100 }}>
                                                            <Tooltip title="تعديل">
                                                                <IconButton 
                                                                    size="small"
                                                                    onClick={() => handleOpenEdit(part)}
                                                                    sx={{ bgcolor: 'primary.light', color: 'primary.main', '&:hover': { bgcolor: 'primary.main', color: 'white' } }}
                                                                >
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="حذف">
                                                                <IconButton 
                                                                    size="small"
                                                                    onClick={() => handleDelete(part.id)}
                                                                    sx={{ bgcolor: 'error.light', color: 'error.main', '&:hover': { bgcolor: 'error.main', color: 'white' } }}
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
                </Paper>

                {/* Dialog */}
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
                    <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 1 }}>
                        {editingId ? 'تعديل قطعة الغيار' : 'إضافة قطعة جديدة'}
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <TextField
                                fullWidth
                                label="اسم القطعة *"
                                value={formData.name}
                                onChange={handleChange('name')}
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                            <TextField
                                fullWidth
                                label="الوصف"
                                value={formData.description}
                                onChange={handleChange('description')}
                                multiline
                                rows={2}
                                InputProps={{ sx: { borderRadius: '12px' } }}
                            />
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField
                                    fullWidth
                                    label="الكمية *"
                                    type="number"
                                    value={formData.stock}
                                    onChange={handleChange('stock')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                                <TextField
                                    fullWidth
                                    label="الحد الأدنى *"
                                    type="number"
                                    value={formData.minStock}
                                    onChange={handleChange('minStock')}
                                    helperText="للتنبيه عند انخفاض المخزون"
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                />
                            </Box>
                            <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                                <TextField
                                    fullWidth
                                    label="السعر *"
                                    type="number"
                                    value={formData.cost}
                                    onChange={handleChange('cost')}
                                    InputProps={{ 
                                        endAdornment: <Typography variant="caption" sx={{ ml: 1 }}>₪</Typography>,
                                        sx: { borderRadius: '12px' } 
                                    }}
                                />
                                <TextField
                                    select
                                    fullWidth
                                    label="الوحدة"
                                    value={formData.unit}
                                    onChange={handleChange('unit')}
                                    InputProps={{ sx: { borderRadius: '12px' } }}
                                >
                                    <MenuItem value="pcs">قطعة (pcs)</MenuItem>
                                    <MenuItem value="kg">كيلوجرام (kg)</MenuItem>
                                    <MenuItem value="m">متر (m)</MenuItem>
                                    <MenuItem value="l">لتر (l)</MenuItem>
                                    <MenuItem value="set">طقم (set)</MenuItem>
                                </TextField>
                            </Box>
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
                            sx={{ borderRadius: '12px', px: 4, py: 1, fontWeight: 'bold', bgcolor: '#059669', '&:hover': { bgcolor: '#047857' }, boxShadow: '0 4px 12px rgba(5, 150, 105, 0.2)' }}
                        >
                            {saving ? <CircularProgress size={24} color="inherit" /> : 'حفظ'}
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
            </PageTransition>
        </PageContainer>
    );
};

export default InventoryManagement;
