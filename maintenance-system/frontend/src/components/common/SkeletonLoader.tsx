import { Box, Skeleton, Stack, Paper } from '@mui/material';

interface SkeletonLoaderProps {
    variant?: 'card' | 'table' | 'list' | 'stats';
    count?: number;
}

/**
 * Skeleton Loader Component
 * Provides loading states for different content types
 */
const SkeletonLoader = ({ variant = 'card', count = 3 }: SkeletonLoaderProps) => {
    if (variant === 'stats') {
        return (
            <Stack direction="row" spacing={3} flexWrap="wrap">
                {Array.from({ length: count }).map((_, index) => (
                    <Paper key={index} sx={{ p: 3, borderRadius: '16px', flex: '1 1 200px' }}>
                        <Skeleton variant="rectangular" width={40} height={40} sx={{ borderRadius: '8px', mb: 2 }} />
                        <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
                        <Skeleton variant="text" width="40%" height={32} />
                    </Paper>
                ))}
            </Stack>
        );
    }

    if (variant === 'table') {
        return (
            <Paper sx={{ borderRadius: '16px', overflow: 'hidden' }}>
                <Box sx={{ p: 2 }}>
                    {Array.from({ length: count }).map((_, index) => (
                        <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                            <Skeleton variant="circular" width={40} height={40} />
                            <Box sx={{ flex: 1 }}>
                                <Skeleton variant="text" width="40%" height={20} />
                                <Skeleton variant="text" width="60%" height={16} />
                            </Box>
                            <Skeleton variant="rectangular" width={80} height={32} sx={{ borderRadius: '8px' }} />
                        </Box>
                    ))}
                </Box>
            </Paper>
        );
    }

    if (variant === 'list') {
        return (
            <Stack spacing={2}>
                {Array.from({ length: count }).map((_, index) => (
                    <Paper key={index} sx={{ p: 3, borderRadius: '16px' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                            <Skeleton variant="text" width="50%" height={24} />
                            <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: '12px' }} />
                        </Box>
                        <Skeleton variant="text" width="80%" height={16} sx={{ mb: 1 }} />
                        <Skeleton variant="text" width="60%" height={16} />
                    </Paper>
                ))}
            </Stack>
        );
    }

    // Default: card variant
    return (
        <Stack spacing={3}>
            {Array.from({ length: count }).map((_, index) => (
                <Paper key={index} sx={{ p: 4, borderRadius: '24px' }}>
                    <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
                    <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="80%" height={20} sx={{ mb: 3 }} />
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Skeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: '8px' }} />
                        <Skeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: '8px' }} />
                    </Box>
                </Paper>
            ))}
        </Stack>
    );
};

export default SkeletonLoader;
