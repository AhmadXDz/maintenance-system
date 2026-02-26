import { Box, Typography, Button, IconButton, useTheme, useMediaQuery } from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { colors } from '../../theme';

interface ActionButton {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    variant?: 'contained' | 'outlined' | 'text';
    color?: 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info';
}

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    actions?: ActionButton[];
    showBackButton?: boolean;
    backPath?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    icon,
    actions,
    showBackButton,
    backPath,
}) => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                gap: 2,
                mb: 4,
                pb: 3,
                borderBottom: '1px solid #E2E8F0',
            }}
        >
            <Box display="flex" alignItems="center" gap={2}>
                {showBackButton && (
                    <IconButton
                        onClick={() => backPath ? navigate(backPath) : navigate(-1)}
                        sx={{
                            bgcolor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '10px',
                            boxShadow: '0 1px 4px rgba(15, 23, 42, 0.06)',
                            '&:hover': {
                                bgcolor: '#F8FAFC',
                                borderColor: '#CBD5E1',
                                boxShadow: '0 3px 8px rgba(15, 23, 42, 0.08)',
                            },
                            transition: 'all 0.18s ease',
                        }}
                    >
                        <ArrowForward sx={{ transform: 'rotate(180deg)', color: '#475569' }} />
                    </IconButton>
                )}

                {icon && !showBackButton && (
                    <Box
                        sx={{
                            width: 46,
                            height: 46,
                            borderRadius: '12px',
                            background: colors.gradients.primaryVivid,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 6px 16px rgba(15, 111, 191, 0.28)',
                            flexShrink: 0,
                            '& svg': { color: 'white', fontSize: 22 },
                            '& .MuiSvgIcon-root': { color: 'white', fontSize: 22 },
                        }}
                    >
                        {icon}
                    </Box>
                )}

                <Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontFamily: "'Cairo', sans-serif",
                            fontWeight: 800,
                            fontSize: { xs: '1.25rem', md: '1.55rem' },
                            color: '#0F172A',
                            lineHeight: 1.2,
                            letterSpacing: '-0.02em',
                        }}
                    >
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography
                            sx={{
                                fontFamily: "'Tajawal', sans-serif",
                                fontSize: '0.875rem',
                                color: '#64748B',
                                mt: 0.4,
                            }}
                        >
                            {subtitle}
                        </Typography>
                    )}
                </Box>
            </Box>

            {actions && actions.length > 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1.5,
                        width: { xs: '100%', sm: 'auto' },
                    }}
                >
                    {actions.map((action, index) => (
                        <Button
                            key={index}
                            variant={action.variant || 'contained'}
                            color={action.color || 'primary'}
                            startIcon={action.icon}
                            onClick={action.onClick}
                            fullWidth={isMobile}
                            sx={{
                                borderRadius: '10px',
                                px: 3,
                                py: 1.2,
                                fontFamily: "'Cairo', sans-serif",
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                boxShadow: (action.variant === 'contained' || !action.variant)
                                    ? '0 4px 14px rgba(15, 111, 191, 0.28)'
                                    : 'none',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {action.label}
                        </Button>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default PageHeader;
