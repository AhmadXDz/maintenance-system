import { Box, Card, CardContent, Typography, alpha, useMediaQuery, useTheme } from '@mui/material';
import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from '@mui/icons-material';

interface QuickActionCardProps {
    title: string;
    description: string;
    icon: ReactNode;
    onClick: () => void;
    color?: string;
    badge?: number;
}

const QuickActionCard = ({ 
    title, 
    description, 
    icon, 
    onClick, 
    color = '#2563EB',
    badge 
}: QuickActionCardProps) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // Mobile: Compact horizontal list-item style
    if (isMobile) {
        return (
            <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.15 }}>
                <Card
                    onClick={onClick}
                    sx={{
                        cursor: 'pointer',
                        borderRadius: '14px',
                        border: '1px solid',
                        borderColor: alpha(color, 0.12),
                        background: '#ffffff',
                        boxShadow: `0 2px 8px ${alpha(color, 0.06)}`,
                        position: 'relative',
                        overflow: 'visible',
                        '&:active': {
                            bgcolor: alpha(color, 0.04),
                        }
                    }}
                >
                    {badge !== undefined && badge > 0 && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: -6,
                                right: -6,
                                bgcolor: 'error.main',
                                color: 'white',
                                borderRadius: '50%',
                                width: 22,
                                height: 22,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                fontSize: '0.65rem',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                zIndex: 1
                            }}
                        >
                            {badge > 99 ? '99+' : badge}
                        </Box>
                    )}
                    <CardContent sx={{ p: '12px 14px !important' }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            {/* Compact icon */}
                            <Box
                                sx={{
                                    width: 42,
                                    height: 42,
                                    borderRadius: '12px',
                                    bgcolor: alpha(color, 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: color,
                                    flexShrink: 0,
                                    '& svg': { fontSize: 22 }
                                }}
                            >
                                {icon}
                            </Box>
                            {/* Text */}
                            <Box flex={1} minWidth={0}>
                                <Typography 
                                    fontWeight="700" 
                                    sx={{ fontSize: '0.9rem', lineHeight: 1.3, color: 'text.primary' }}
                                >
                                    {title}
                                </Typography>
                                <Typography 
                                    color="text.secondary"
                                    sx={{ fontSize: '0.75rem', lineHeight: 1.3, mt: 0.25 }}
                                    noWrap
                                >
                                    {description}
                                </Typography>
                            </Box>
                            {/* Arrow indicator */}
                            <ChevronLeft sx={{ color: alpha(color, 0.4), fontSize: 20, flexShrink: 0 }} />
                        </Box>
                    </CardContent>
                </Card>
            </motion.div>
        );
    }

    // Desktop/Tablet: Full vertical card
    return (
        <motion.div
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
        >
            <Card
                onClick={onClick}
                sx={{
                    cursor: 'pointer',
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: alpha(color, 0.2),
                    position: 'relative',
                    overflow: 'visible',
                    background: `linear-gradient(145deg, #ffffff 0%, ${alpha(color, 0.03)} 100%)`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    height: '100%',
                    minHeight: '180px',
                    boxShadow: `0 4px 20px ${alpha(color, 0.08)}`,
                    '&:hover': {
                        borderColor: color,
                        transform: 'translateY(-5px)',
                        boxShadow: `0 15px 30px ${alpha(color, 0.2)}`,
                        '& .action-icon': {
                            transform: 'scale(1.1) rotate(5deg)',
                            bgcolor: color,
                            color: 'white',
                            boxShadow: `0 8px 16px ${alpha(color, 0.3)}`,
                        }
                    }
                }}
            >
                {badge !== undefined && badge > 0 && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: -8,
                            right: -8,
                            bgcolor: 'error.main',
                            color: 'white',
                            borderRadius: '50%',
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                            zIndex: 1
                        }}
                    >
                        {badge > 99 ? '99+' : badge}
                    </Box>
                )}
                <CardContent sx={{ p: 3 }}>
                    <Box
                        className="action-icon"
                        sx={{
                            width: 64,
                            height: 64,
                            borderRadius: '20px',
                            bgcolor: alpha(color, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: 2.5,
                            color: color,
                            transition: 'all 0.3s ease',
                            '& svg': { fontSize: 32 }
                        }}
                    >
                        {icon}
                    </Box>
                    <Typography 
                        variant="h6" 
                        fontWeight="700" 
                        gutterBottom
                        sx={{ color: 'text.primary', fontSize: '1.25rem' }}
                    >
                        {title}
                    </Typography>
                    <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ lineHeight: 1.6, fontSize: '0.875rem' }}
                    >
                        {description}
                    </Typography>
                </CardContent>
            </Card>
        </motion.div>
    );
};

export default QuickActionCard;
