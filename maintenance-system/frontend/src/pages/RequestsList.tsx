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
    Grid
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
                <Box mb={4} display="flex" alignItems="center" gap={2}>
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
                        <Typography variant="h4" fontWeight="800" color="primary.main">طلبات الصيانة</Typography>
                        <Typography variant="body2" color="text.secondary">إدارة ومتابعة كافة طلبات الصيانة في النظام</Typography>
                    </Box>
                </Box>

                <Paper sx={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                    {/* Toolbar */}
                    <Box p={3} bgcolor="grey.50" borderBottom="1px solid" borderColor="divider" display="flex" gap={2}>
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
                            variant={filterAnchorEl || statusFilter !== 'ALL' || priorityFilter !== 'ALL' ? "contained" : "outlined"} 
                            startIcon={<FilterList />} 
                            onClick={handleFilterClick}
                            sx={{ borderRadius: '12px', minWidth: 100 }}
                        >
                            تصفية
                        </Button>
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
                    </Box>

                    {/* Table */}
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
                </Paper>
            </PageTransition>
        </PageContainer>
    );
};

export default RequestsList;
