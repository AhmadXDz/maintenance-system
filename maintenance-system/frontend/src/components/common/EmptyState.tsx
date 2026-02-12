import { Box, Typography, Button } from '@mui/material';
import { type ReactNode } from 'react';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

/**
 * Empty State Component
 * Displays a friendly message when there's no data to show
 */
const EmptyState = ({ icon, title, description, actionLabel, onAction }: EmptyStateProps) => {
    return (
        <Box
            sx={{
                textAlign: 'center',
                py: 8,
                px: 4,
                bgcolor: 'background.paper',
                borderRadius: '16px',
                border: '1px dashed',
                borderColor: 'divider',
            }}
        >
            {icon && (
                <Box
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        color: '#ffffff',
                        mb: 3,
                    }}
                >
                    {icon}
                </Box>
            )}
            
            <Typography variant="h6" fontWeight="700" gutterBottom>
                {title}
            </Typography>
            
            {description && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
                    {description}
                </Typography>
            )}
            
            {actionLabel && onAction && (
                <Button
                    variant="contained"
                    onClick={onAction}
                    sx={{ borderRadius: '12px', px: 4 }}
                >
                    {actionLabel}
                </Button>
            )}
        </Box>
    );
};

export default EmptyState;
