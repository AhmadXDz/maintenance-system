import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import { motion } from 'framer-motion';
import { type ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    trend?: {
        value: string;
        isPositive: boolean;
    };
    accentColor?: string;
    accentGradient?: string;
    onClick?: () => void;
    sx?: SxProps<Theme>;
}

/**
 * Premium Enterprise Metric Card
 * بطاقة إحصائية احترافية: خلفية بيضاء + شريط لوني علوي + أيقونة متدرجة
 */
const StatCard = ({
    title,
    value,
    icon,
    trend,
    accentColor    = '#0F6FBF',
    accentGradient = 'linear-gradient(135deg, #1a80d4 0%, #0F6FBF 50%, #0A5491 100%)',
    onClick,
    sx,
}: StatCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
            whileHover={onClick ? { y: -3, scale: 1.01 } : {}}
            style={{ height: '100%' }}
        >
            <Box
                onClick={onClick}
                sx={{
                    position: 'relative',
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '14px',
                    p: { xs: 2.5, md: 3 },
                    height: '100%',
                    cursor: onClick ? 'pointer' : 'default',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.22s ease',
                    '&:hover': onClick ? {
                        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.11), 0 4px 10px rgba(15, 23, 42, 0.07)',
                        borderColor: `${accentColor}55`,
                    } : {},
                    // Top accent bar — thicker for more presence
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: accentGradient,
                        borderRadius: '14px 14px 0 0',
                    },
                    // Subtle background decoration
                    '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: -20,
                        left: -20,
                        width: 100,
                        height: 100,
                        borderRadius: '50%',
                        background: `${accentColor}08`,
                        pointerEvents: 'none',
                    },
                    ...sx,
                }}
            >
                {/* Icon + Title Row */}
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2.25}>
                    <Typography
                        sx={{
                            fontFamily: "'Tajawal', sans-serif",
                            fontWeight: 600,
                            fontSize: '0.82rem',
                            color: '#64748B',
                            lineHeight: 1.5,
                            maxWidth: '62%',
                        }}
                    >
                        {title}
                    </Typography>

                    {/* Gradient Icon Container */}
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '12px',
                            background: accentGradient,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            boxShadow: `0 4px 12px ${accentColor}35`,
                            transition: 'all 0.22s ease',
                            '& svg': {
                                fontSize: 22,
                                color: 'white',
                            },
                        }}
                    >
                        {icon}
                    </Box>
                </Box>

                {/* Value — large and bold */}
                <Typography
                    sx={{
                        fontFamily: "'Cairo', sans-serif",
                        fontWeight: 800,
                        fontSize: { xs: '2.1rem', md: '2.35rem' },
                        color: '#0F172A',
                        lineHeight: 1,
                        mb: trend ? 1.5 : 0,
                        letterSpacing: '-0.02em',
                    }}
                >
                    {value}
                </Typography>

                {/* Trend Badge */}
                {trend && (
                    <Box display="flex" alignItems="center" gap={0.75}>
                        <Box
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 1,
                                py: 0.3,
                                borderRadius: '6px',
                                bgcolor: trend.isPositive ? '#DCFCE7' : '#FEE2E2',
                                color: trend.isPositive ? '#15803D' : '#B91C1C',
                                border: `1px solid ${trend.isPositive ? '#86EFAC' : '#FCA5A5'}`,
                                fontFamily: "'Cairo', sans-serif",
                                fontWeight: 700,
                                fontSize: '0.75rem',
                            }}
                        >
                            {trend.isPositive ? '↑' : '↓'} {trend.value}
                        </Box>
                        <Typography
                            sx={{
                                fontFamily: "'Tajawal', sans-serif",
                                fontSize: '0.75rem',
                                color: '#94A3B8',
                            }}
                        >
                            نسبة الإنجاز
                        </Typography>
                    </Box>
                )}
            </Box>
        </motion.div>
    );
};

export default StatCard;
