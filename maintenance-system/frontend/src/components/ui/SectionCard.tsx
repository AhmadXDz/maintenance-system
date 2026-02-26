import React from 'react';
import { Paper, Box, Typography, Divider, type SxProps, type Theme } from '@mui/material';

interface SectionCardProps {
    title?: string;
    subtitle?: string;
    children: React.ReactNode;
    action?: React.ReactNode;
    noPadding?: boolean;
    accentColor?: string;
    sx?: SxProps<Theme>;
}

const SectionCard: React.FC<SectionCardProps> = ({
    title,
    subtitle,
    children,
    action,
    noPadding = false,
    accentColor = '#0F6FBF',
    sx = {},
}) => {
    return (
        <Paper
            elevation={0}
            sx={{
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid #E2E8F0',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)',
                bgcolor: '#FFFFFF',
                mb: 3,
                transition: 'box-shadow 0.2s ease',
                '&:hover': {
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.07)',
                },
                ...sx,
            }}
        >
            {(title || action) && (
                <>
                    <Box
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2.25,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderRight: `3px solid ${accentColor}`,
                        }}
                    >
                        <Box>
                            {title && (
                                <Typography
                                    sx={{
                                        fontFamily: "'Cairo', sans-serif",
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: '#0F172A',
                                        letterSpacing: '-0.01em',
                                    }}
                                >
                                    {title}
                                </Typography>
                            )}
                            {subtitle && (
                                <Typography
                                    sx={{
                                        fontFamily: "'Tajawal', sans-serif",
                                        fontSize: '0.8rem',
                                        color: '#64748B',
                                        mt: 0.25,
                                    }}
                                >
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        {action && <Box>{action}</Box>}
                    </Box>
                    <Divider sx={{ borderColor: '#F1F5F9' }} />
                </>
            )}
            <Box
                sx={{
                    p: noPadding ? 0 : { xs: 2, sm: 3 },
                }}
            >
                {children}
            </Box>
        </Paper>
    );
};

export default SectionCard;
