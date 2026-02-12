import { Box, Typography, Stepper, Step, StepLabel, StepContent, Chip } from '@mui/material';
import { 
  CheckCircle,
  HourglassEmpty,
  Circle
} from '@mui/icons-material';
import { formatDateTime } from '../../utils/formatUtils';
import { motion } from 'framer-motion';

interface TimelineEvent {
    date: string;
    title: string;
    description?: string;
    status: 'completed' | 'current' | 'pending';
    user?: string;
}

interface TimelineProps {
    events: TimelineEvent[];
}

const Timeline = ({ events }: TimelineProps) => {
    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle sx={{ color: '#10B981' }} />;
            case 'current':
                return <HourglassEmpty sx={{ color: '#F59E0B' }} />;
            default:
                return <Circle sx={{ color: '#9CA3AF' }} />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return '#10B981';
            case 'current':
                return '#F59E0B';
            default:
                return '#9CA3AF';
        }
    };

    return (
        <Stepper orientation="vertical" sx={{ mt: 2 }}>
            {events.map((event, index) => (
                <Step key={index} active={event.status !== 'pending'} completed={event.status === 'completed'}>
                    <StepLabel
                        StepIconComponent={() => getStatusIcon(event.status)}
                        sx={{
                            '& .MuiStepLabel-label': {
                                fontWeight: event.status === 'current' ? 700 : 500,
                            },
                        }}
                    >
                        <Box>
                            <Typography variant="subtitle2" fontWeight={event.status === 'current' ? 700 : 600}>
                                {event.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {formatDateTime(event.date)}
                            </Typography>
                        </Box>
                    </StepLabel>
                    <StepContent>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.1 * index }}
                        >
                            <Box sx={{ pl: 2, pb: 2 }}>
                                {event.description && (
                                    <Typography variant="body2" color="text.secondary" mb={1}>
                                        {event.description}
                                    </Typography>
                                )}
                                {event.user && (
                                    <Chip
                                        label={event.user}
                                        size="small"
                                        sx={{
                                            bgcolor: `${getStatusColor(event.status)}15`,
                                            color: getStatusColor(event.status),
                                            fontWeight: 600,
                                        }}
                                    />
                                )}
                            </Box>
                        </motion.div>
                    </StepContent>
                </Step>
            ))}
        </Stepper>
    );
};

export default Timeline;
