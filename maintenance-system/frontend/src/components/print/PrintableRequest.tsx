import React from 'react';
import { Box, Typography, Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { type Request } from '../../services/requestService';
import { formatCurrency } from '../../utils/formatUtils';

interface PrintableRequestProps {
    request: Request;
}

export const PrintableRequest = React.forwardRef<HTMLDivElement, PrintableRequestProps>(({ request }, ref) => {
    return (
        <div ref={ref} style={{ padding: '40px', direction: 'rtl', fontFamily: 'Arial, sans-serif' }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} borderBottom="2px solid #000" pb={2}>
                <Box>
                    <Typography variant="h4" fontWeight="bold">المستشفى الأهلي</Typography>
                    <Typography variant="subtitle1">إدارة الصيانة الهندسية</Typography>
                </Box>
                <Box textAlign="left">
                    <Typography variant="h5" fontWeight="bold">تقرير طلب صيانة</Typography>
                    <Typography variant="body1">رقم الطلب: {request.requestNumber}</Typography>
                    <Typography variant="body2">تاريخ الطباعة: {new Date().toLocaleDateString('ar-EG')}</Typography>
                </Box>
            </Box>

            {/* Request Details */}
            <Grid container spacing={3} mb={4}>
                <Grid size={{ xs: 6 }}>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">عنوان الطلب:</Typography>
                        <Typography variant="body1">{request.title}</Typography>
                    </Box>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">مقدم الطلب:</Typography>
                        <Typography variant="body1">{request.requester?.fullName} ({request.requester?.department})</Typography>
                    </Box>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">الموقع:</Typography>
                        <Typography variant="body1">{request.location} - {request.department}</Typography>
                    </Box>
                </Grid>
                <Grid size={{ xs: 6 }}>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">الحالة:</Typography>
                        <Typography variant="body1">{request.status}</Typography>
                    </Box>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">الأولوية:</Typography>
                        <Typography variant="body1">{request.priority}</Typography>
                    </Box>
                    <Box mb={2}>
                        <Typography variant="subtitle2" fontWeight="bold">الفني المعين:</Typography>
                        <Typography variant="body1">{request.assignedTechnician?.fullName || 'غير معين'}</Typography>
                    </Box>
                </Grid>
            </Grid>

            <Box mb={4}>
                <Typography variant="h6" fontWeight="bold" gutterBottom style={{ backgroundColor: '#f0f0f0', padding: '5px' }}>
                    وصف المشكلة
                </Typography>
                <Typography variant="body1" style={{ whiteSpace: 'pre-wrap' }}>
                    {request.description}
                </Typography>
            </Box>

            {/* Spare Parts */}
            {request.spareParts && request.spareParts.length > 0 && (
                <Box mb={4}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom style={{ backgroundColor: '#f0f0f0', padding: '5px' }}>
                        قطع الغيار المستخدمة
                    </Typography>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>اسم القطعة</TableCell>
                                    <TableCell align="center">الكمية</TableCell>
                                    <TableCell align="center">التكلفة المتوقعة</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {request.spareParts.map((usage) => (
                                    <TableRow key={usage.id}>
                                        <TableCell>{usage.part?.name}</TableCell>
                                        <TableCell align="center">{usage.quantity}</TableCell>
                                        <TableCell align="center">{formatCurrency(usage.quantity * (usage.part?.cost || 0))}</TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={2} align="right" style={{ fontWeight: 'bold' }}>الإجمالي</TableCell>
                                    <TableCell align="center" style={{ fontWeight: 'bold' }}>
                                        {formatCurrency(request.spareParts.reduce((acc: number, curr) => acc + (curr.quantity * (curr.part?.cost || 0)), 0))}
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            {/* Footer */}
            <Box mt={8} borderTop="1px solid #ddd" pt={2} display="flex" justifyContent="space-between">
                <Box textAlign="center" width="30%">
                    <Typography variant="body2" fontWeight="bold">توقيع الفني</Typography>
                    <Box height={50} borderBottom="1px dashed #999" mt={4}></Box>
                </Box>
                <Box textAlign="center" width="30%">
                    <Typography variant="body2" fontWeight="bold">توقيع مدير الصيانة</Typography>
                    <Box height={50} borderBottom="1px dashed #999" mt={4}></Box>
                </Box>
            </Box>
        </div>
    );
});
