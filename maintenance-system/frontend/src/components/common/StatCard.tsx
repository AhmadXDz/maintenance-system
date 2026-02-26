import { Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: number | string;
    icon: ReactNode;
    color: string;
    loading?: boolean;
    subtitle?: string;
    trend?: {
        value: number;
        isPositive: boolean;
    };
}

const StatCard = ({ title, value, icon, color, loading, subtitle, trend }: StatCardProps) => {
    if (loading) {
        return (
            <Card sx={{ height: '100%', borderRadius: '16px' }}>
                <CardContent>
                    <Skeleton variant="rectangular" height={100} />
                </CardContent>
            </Card>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ height: '100%' }}
        >
            <Card
                sx={{
                    height: '100%',
                    borderRadius: '16px',
                    border: `2px solid ${color}20`,
                    transition: 'all 0.3s ease',
                    background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 12px 24px ${color}30`,
                        borderColor: color,
                    },
                }}
            >
                <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={{ xs: 1, sm: 1.5, md: 2 }}>
                        <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight="600" mb={0.5} sx={{ fontSize: { xs: '0.8rem', sm: '0.85rem', md: '0.875rem' } }}>
                                {title}
                            </Typography>
                            <Typography variant="h4" fontWeight="800" color={color} sx={{ fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' } }}>
                                {value}
                            </Typography>
                            {subtitle && (
                                <Typography variant="caption" color="text.secondary" mt={0.5} sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        <Box
                            sx={{
                                width: { xs: 48, sm: 52, md: 56 },
                                height: { xs: 48, sm: 52, md: 56 },
                                borderRadius: '50%',
                                bgcolor: `${color}20`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: color,
                            }}
                        >
                            {icon}
                        </Box>
                    </Box>

                    {trend && (
                        <Box display="flex" alignItems="center" gap={0.5}>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: trend.isPositive ? '#10B981' : '#EF4444',
                                    fontWeight: 600,
                                }}
                            >
                                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                عن الشهر الماضي
                            </Typography>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
};

export default StatCard;
