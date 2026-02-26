import { Box, Card, CardContent, Typography, alpha } from '@mui/material';
import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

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
                    borderRadius: { xs: '16px', sm: '20px', md: '24px' },
                    border: '1px solid',
                    borderColor: alpha(color, 0.2),
                    position: 'relative',
                    overflow: 'visible',
                    background: `linear-gradient(145deg, #ffffff 0%, ${alpha(color, 0.03)} 100%)`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    height: '100%',
                    minHeight: { xs: '150px', sm: '170px', md: '180px' },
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
                <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                    <Box
                        className="action-icon"
                        sx={{
                            width: { xs: 52, sm: 58, md: 64 },
                            height: { xs: 52, sm: 58, md: 64 },
                            borderRadius: { xs: '16px', sm: '18px', md: '20px' },
                            bgcolor: alpha(color, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: { xs: 1.5, sm: 2, md: 2.5 },
                            color: color,
                            transition: 'all 0.3s ease',
                            '& svg': {
                                fontSize: { xs: 28, sm: 30, md: 32 }
                            }
                        }}
                    >
                        {icon}
                    </Box>
                    <Typography 
                        variant="h6" 
                        fontWeight="700" 
                        gutterBottom
                        sx={{ color: 'text.primary', fontSize: { xs: '1rem', sm: '1.15rem', md: '1.25rem' } }}
                    >
                        {title}
                    </Typography>
                    <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ lineHeight: 1.6, fontSize: { xs: '0.8rem', sm: '0.85rem', md: '0.875rem' } }}
                    >
                        {description}
                    </Typography>
                </CardContent>
            </Card>
        </motion.div>
    );
};

export default QuickActionCard;
