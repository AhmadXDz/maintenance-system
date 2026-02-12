import { Card, CardContent, Typography, Box, Skeleton, useMediaQuery, useTheme } from '@mui/material';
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
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    if (loading) {
        return (
            <Card sx={{ height: '100%', borderRadius: { xs: '12px', sm: '16px' } }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 3 } }}>
                    <Skeleton variant="rectangular" height={isMobile ? 50 : 100} sx={{ borderRadius: '8px' }} />
                </CardContent>
            </Card>
        );
    }

    // Mobile: Compact horizontal strip
    if (isMobile) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                style={{ height: '100%' }}
            >
                <Card
                    sx={{
                        height: '100%',
                        borderRadius: '12px',
                        border: `1.5px solid ${color}18`,
                        background: `linear-gradient(135deg, ${color}08 0%, ${color}03 100%)`,
                        boxShadow: 'none',
                    }}
                >
                    <CardContent sx={{ p: '10px 14px !important' }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            <Box
                                sx={{
                                    width: 38,
                                    height: 38,
                                    borderRadius: '10px',
                                    bgcolor: `${color}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: color,
                                    flexShrink: 0,
                                    '& svg': { fontSize: 20 }
                                }}
                            >
                                {icon}
                            </Box>
                            <Box flex={1} minWidth={0}>
                                <Typography 
                                    variant="caption" 
                                    color="text.secondary" 
                                    fontWeight="600"
                                    sx={{ fontSize: '0.7rem', lineHeight: 1.2 }}
                                >
                                    {title}
                                </Typography>
                                <Typography 
                                    fontWeight="800" 
                                    color={color}
                                    sx={{ fontSize: '1.25rem', lineHeight: 1.2 }}
                                >
                                    {value}
                                </Typography>
                            </Box>
                            {trend && (
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: trend.isPositive ? '#10B981' : '#EF4444',
                                        fontWeight: 700,
                                        fontSize: '0.7rem',
                                        flexShrink: 0,
                                    }}
                                >
                                    {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                                </Typography>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>
        );
    }

    // Desktop/Tablet: Full vertical card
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
                <CardContent sx={{ p: 3 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight="600" mb={0.5}>
                                {title}
                            </Typography>
                            <Typography variant="h4" fontWeight="800" color={color}>
                                {value}
                            </Typography>
                            {subtitle && (
                                <Typography variant="caption" color="text.secondary" mt={0.5}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        <Box
                            sx={{
                                width: 56,
                                height: 56,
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
