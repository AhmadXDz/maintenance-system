import { Button, type ButtonProps } from '@mui/material';
import { colors } from '../../theme';

type GradientType = 'primary' | 'secondary' | 'warm' | 'cool' | 'danger';

interface GradientButtonProps extends Omit<ButtonProps, 'variant'> {
    gradient?: GradientType;
}

/**
 * GradientButton Component
 * زر بتدرج لوني احترافي مع تأثيرات hover premium
 */
const GradientButton = ({ 
    gradient = 'primary', 
    children, 
    sx, 
    ...props 
}: GradientButtonProps) => {
    const gradientMap: Record<GradientType, string> = {
        primary: colors.gradients.primary,
        secondary: colors.gradients.secondary,
        warm: colors.gradients.warm,
        cool: colors.gradients.cool,
        danger: colors.gradients.danger,
    };

    return (
        <Button
            {...props}
            variant="contained"
            sx={{
                background: gradientMap[gradient],
                color: 'white',
                fontWeight: 700,
                borderRadius: '14px',
                padding: '12px 32px',
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 8px 24px rgba(5, 150, 105, 0.25)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    transform: 'translateY(-3px) scale(1.02)',
                    boxShadow: '0 12px 32px rgba(5, 150, 105, 0.35)',
                },
                '&:active': {
                    transform: 'scale(0.98)',
                },
                ...sx,
            }}
        >
            {children}
        </Button>
    );
};

export default GradientButton;
