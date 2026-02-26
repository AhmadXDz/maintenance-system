import { Card, type CardProps } from '@mui/material';
import { motion } from 'framer-motion';

interface GlassCardProps extends CardProps {
    blur?: number;
    opacity?: number;
}

/**
 * GlassCard Component
 * بطاقة بتأثير زجاجي (Glassmorphism) احترافي
 */
const GlassCard = ({ 
    blur = 20, 
    opacity = 0.7, 
    children, 
    sx, 
    ...props 
}: GlassCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card
                {...props}
                sx={{
                    background: `rgba(255, 255, 255, ${opacity})`,
                    backdropFilter: `blur(${blur}px)`,
                    WebkitBackdropFilter: `blur(${blur}px)`,
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
                    borderRadius: '24px',
                    overflow: 'hidden',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.12)',
                    },
                    ...sx,
                }}
            >
                {children}
            </Card>
        </motion.div>
    );
};

export default GlassCard;
