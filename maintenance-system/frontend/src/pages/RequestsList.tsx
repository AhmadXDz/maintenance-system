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
    Chip,
    IconButton,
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
    Card,
    CardContent,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import { 
    Visibility, 
    Search, 
    FilterList,
    ArrowForward
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../components/layout/PageContainer';
import PageTransition from '../components/common/PageTransition';
import { requestService, type Request } from '../services/requestService';
import { getStatusLabel, getPriorityLabel } from '../utils/translationUtils';
import { formatDate } from '../utils/formatUtils';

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
                setRequests(data.data || []);
            } catch (error) {
                console.error("Failed to fetch requests", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRequests();
    }, []);

    const filteredRequests = requests.filter(req => {
        const matchesSearch = req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.requestNumber.includes(searchQuery) ||
            req.location.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || req.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
        setFilterAnchorEl(event.currentTarget);
    };

    const handleFilterClose = () => {
        setFilterAnchorEl(null);
    };

    return (
        <PageContainer maxWidth="lg">
            <PageTransition>
                <Box mb={{ xs: 3, sm: 4 }} display="flex" alignItems="center" gap={2}>
                    <IconButton 
                        onClick={() => navigate('/')} 
                        sx={{ 
                            bgcolor: 'white', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            '&:hover': { bgcolor: 'grey.50' },
                        }}
                    >
                        <ArrowForward />
                    </IconButton>
                    <Box>
                        <Typography variant="h4" fontWeight="800" color="primary.main" sx={{ fontSize: { xs: '1.25rem', sm: '2rem', md: '2.125rem' } }}>طلبات الصيانة</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>إدارة ومتابعة كافة الطلبات</Typography>
                    </Box>
                </Box>

                <Paper sx={{ borderRadius: { xs: '16px', sm: '20px', md: '24px' }, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                    {/* Toolbar */}
                    <Box p={{ xs: 2, sm: 2.5, md: 3 }} bgcolor="grey.50" borderBottom="1px solid" borderColor="divider" display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                        <TextField
                            placeholder="بحث برقم الطلب، العنوان، أو الموقع..."
                            size="small"
                            fullWidth
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search color="action" />
                                    </InputAdornment>
                                ),
                                sx: { bgcolor: 'white', borderRadius: '12px' }
                            }}
                        />
                        <Button 
                            variant={statusFilter !== 'ALL' || priorityFilter !== 'ALL' ? "contained" : "outlined"} 
                            startIcon={<FilterList />} 
                            onClick={handleFilterClick}
                            fullWidth={isMobile}
                            sx={{ borderRadius: '12px', minWidth: { xs: '100%', sm: 100 } }}
                        >
                            تصفية
                        </Button>
                        
                        {!isMobile ? (
                            <Popover
                                open={Boolean(filterAnchorEl)}
                                anchorEl={filterAnchorEl}
                                onClose={handleFilterClose}
                                anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'left',
                                }}
                            >
                                <Box p={2} width={300}>
                                    <Typography variant="subtitle2" fontWeight="bold" mb={2}>تصفية الطلبات</Typography>
                                    <Grid container spacing={2}>
                                        <Grid size={{ xs: 12 }}>
                                            <FormControl fullWidth size="small">
                                                <InputLabel>الحالة</InputLabel>
                                                <Select
                                                    value={statusFilter}
                                                    label="الحالة"
                                                    onChange={(e) => setStatusFilter(e.target.value)}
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
                                                <InputLabel>الأولوية</InputLabel>
                                                <Select
                                                    value={priorityFilter}
                                                    label="الأولوية"
                                                    onChange={(e) => setPriorityFilter(e.target.value)}
                                                >
                                                    <MenuItem value="ALL">الكل</MenuItem>
                                                    <MenuItem value="URGENT">طارئة</MenuItem>
                                                    <MenuItem value="HIGH">عالية</MenuItem>
                                                    <MenuItem value="MEDIUM">متوسطة</MenuItem>
                                                    <MenuItem value="LOW">منخفضة</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid size={{ xs: 12 }}>
                                            <Button fullWidth onClick={() => { setStatusFilter('ALL'); setPriorityFilter('ALL'); }} color="inherit">
                                                إعادة تعيين
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Popover>
                        ) : (
                            <Dialog 
                                open={Boolean(filterAnchorEl)} 
                                onClose={handleFilterClose}
                                fullScreen
                                PaperProps={{
                                    sx: { borderRadius: 0 }
                                }}
                            >
                                <DialogTitle sx={{ fontWeight: 800 }}>تصفية الطلبات</DialogTitle>
                                <DialogContent>
                                    <Stack spacing={3} mt={2}>
                                        <FormControl fullWidth>
                                            <InputLabel>الحالة</InputLabel>
                                            <Select
                                                value={statusFilter}
                                                label="الحالة"
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                                sx={{ borderRadius: '12px' }}
                                            >
                                                <MenuItem value="ALL">الكل</MenuItem>
                                                <MenuItem value="NEW">جديد</MenuItem>
                                                <MenuItem value="IN_PROGRESS">قيد التنفيذ</MenuItem>
                                                <MenuItem value="COMPLETED">مكتمل</MenuItem>
                                                <MenuItem value="CANCELLED">ملغي</MenuItem>
                                            </Select>
                                        </FormControl>
                                        <FormControl fullWidth>
                                            <InputLabel>الأولوية</InputLabel>
                                            <Select
                                                value={priorityFilter}
                                                label="الأولوية"
                                                onChange={(e) => setPriorityFilter(e.target.value)}
                                                sx={{ borderRadius: '12px' }}
                                            >
                                                <MenuItem value="ALL">الكل</MenuItem>
                                                <MenuItem value="URGENT">طارئة</MenuItem>
                                                <MenuItem value="HIGH">عالية</MenuItem>
                                                <MenuItem value="MEDIUM">متوسطة</MenuItem>
                                                <MenuItem value="LOW">منخفضة</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Stack>
                                </DialogContent>
                                <DialogActions sx={{ p: 3, gap: 1 }}>
                                    <Button fullWidth onClick={() => { setStatusFilter('ALL'); setPriorityFilter('ALL'); }} color="inherit" sx={{ borderRadius: '12px' }}>
                                        إعادة تعيين
                                    </Button>
                                    <Button fullWidth variant="contained" onClick={handleFilterClose} sx={{ borderRadius: '12px' }}>
                                        عرض النتائج
                                    </Button>
                                </DialogActions>
                            </Dialog>
                        )}
                    </Box>

                    {/* Table / Cards */}
                    {isMobile ? (
                        // Mobile Card View
                        <Box p={2}>
                            {loading ? (
                                <Box textAlign="center" py={8}>
                                    <Typography color="text.secondary">loading...</Typography>
                                </Box>
                            ) : filteredRequests.length === 0 ? (
                                <Box textAlign="center" py={8}>
                                    <Typography color="text.secondary">لا توجد طلبات مطابقة</Typography>
                                </Box>
                            ) : (
                                <Stack spacing={2}>
                                    {filteredRequests.map((req) => (
                                        <Card 
                                            key={req.id} 
                                            onClick={() => navigate(`/requests/${req.id}`)}
                                            sx={{ 
                                                cursor: 'pointer',
                                                '&:hover': { transform: 'scale(1.01)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
                                                borderRadius: '16px',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                overflow: 'hidden',
                                                boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
                                            }}
                                        >
                                            <Box sx={{ 
                                                height: 4, 
                                                bgcolor: req.status === 'COMPLETED' ? 'success.main' : 
                                                         req.status === 'IN_PROGRESS' ? 'warning.main' : 
                                                         req.status === 'NEW' ? 'primary.main' : 'grey.400' 
                                            }} />
                                            <CardContent sx={{ p: 2.5 }}>
                                                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                                                    <Box>
                                                        <Typography variant="caption" fontWeight="bold" color="primary" sx={{ letterSpacing: 1 }}>
                                                            #{req.requestNumber}
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight="800" mb={0.5}>
                                                            {req.title}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ 
                                                        bgcolor: 'primary.light', 
                                                        color: 'primary.main', 
                                                        p: 1, 
                                                        borderRadius: '10px',
                                                        display: 'flex',
                                                        opacity: 0.8
                                                    }}>
                                                        <Visibility sx={{ fontSize: 18 }} />
                                                    </Box>
                                                </Box>
                                                
                                                <Box display="flex" alignItems="center" gap={1} mb={2}>
                                                    <Box sx={{ bgcolor: 'grey.100', p: 0.5, borderRadius: '6px', display: 'flex' }}>
                                                        <FilterList sx={{ fontSize: 14, color: 'text.secondary' }} />
                                                    </Box>
                                                    <Typography variant="body2" color="text.secondary" fontWeight="500">
                                                        {req.location} {req.department ? ` - ${req.department}` : ''}
                                                    </Typography>
                                                </Box>

                                                <Box display="flex" justifyContent="space-between" alignItems="center">
                                                    <Box display="flex" gap={1}>
                                                        <Chip 
                                                            label={getStatusLabel(req.status)} 
                                                            size="small"
                                                            sx={{ 
                                                                fontWeight: 'bold', 
                                                                borderRadius: '8px',
                                                                fontSize: '0.7rem',
                                                                bgcolor: req.status === 'COMPLETED' ? 'success.lighter' : 
                                                                         req.status === 'IN_PROGRESS' ? 'warning.lighter' : 
                                                                         req.status === 'NEW' ? 'primary.lighter' : 'grey.100',
                                                                color: req.status === 'COMPLETED' ? 'success.dark' : 
                                                                       req.status === 'IN_PROGRESS' ? 'warning.dark' : 
                                                                       req.status === 'NEW' ? 'primary.dark' : 'text.secondary'
                                                            }}
                                                        />
                                                        <Chip 
                                                            label={getPriorityLabel(req.priority)} 
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ 
                                                                fontWeight: 'bold', 
                                                                borderRadius: '8px',
                                                                fontSize: '0.7rem',
                                                                border: '1px solid',
                                                                borderColor: req.priority === 'URGENT' ? 'error.light' : 
                                                                             req.priority === 'HIGH' ? 'warning.light' : 'info.light',
                                                                color: req.priority === 'URGENT' ? 'error.main' : 
                                                                       req.priority === 'HIGH' ? 'warning.main' : 'info.main'
                                                            }}
                                                        />
                                                    </Box>
                                                    <Typography variant="caption" color="text.secondary" fontWeight="500">
                                                        {formatDate(req.createdAt)}
                                                    </Typography>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </Stack>
                            )}
                        </Box>
                    ) : (
                        // Desktop Table View
                        <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'grey.100' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>رقم الطلب</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>العنوان</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>الموقع</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>الحالة</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>الأولوية</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>التاريخ</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }} align="center">إجراءات</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                            loading...
                                        </TableCell>
                                    </TableRow>
                                ) : filteredRequests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                            <Typography color="text.secondary">لا توجد طلبات مطابقة</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredRequests.map((req) => (
                                        <TableRow key={req.id} hover>
                                            <TableCell>
                                                <Typography variant="subtitle2" fontWeight="bold">#{req.requestNumber}</Typography>
                                            </TableCell>
                                            <TableCell>{req.title}</TableCell>
                                            <TableCell>{req.location} {req.department ? ` - ${req.department}` : ''}</TableCell>
                                            <TableCell>
                                                <Chip 
                                                    label={getStatusLabel(req.status)} 
                                                    size="small"
                                                    color={
                                                        req.status === 'COMPLETED' ? 'success' : 
                                                        req.status === 'IN_PROGRESS' ? 'warning' : 
                                                        req.status === 'NEW' ? 'primary' : 'default'
                                                    }
                                                    sx={{ fontWeight: 'bold' }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Chip 
                                                    label={getPriorityLabel(req.priority)} 
                                                    size="small"
                                                    variant="outlined"
                                                    color={
                                                        req.priority === 'URGENT' ? 'error' : 
                                                        req.priority === 'HIGH' ? 'warning' : 'info'
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell>{formatDate(req.createdAt)}</TableCell>
                                            <TableCell align="center">
                                                <IconButton 
                                                    size="small" 
                                                    color="primary"
                                                    onClick={() => navigate(`/requests/${req.id}`)}
                                                >
                                                    <Visibility fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    )}
                </Paper>
            </PageTransition>
        </PageContainer>
    );
};

export default RequestsList;
