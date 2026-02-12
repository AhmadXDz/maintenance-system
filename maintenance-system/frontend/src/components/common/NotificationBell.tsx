import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
    IconButton, 
    Badge, 
    Popover, 
    Typography, 
    Box, 
    List, 
    Divider,
    ListItemButton
} from '@mui/material';
import { Notifications, NotificationsActive, DoneAll, Info, CheckCircle, Warning, Error as ErrorIcon, DeleteSweep } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { notificationService, type Notification } from '../../services/notificationService';
import { socketService } from '../../services/socketService';
import { formatDateTime } from '../../utils/formatUtils';
import { useAuthStore } from '../../store/authStore';
import { getStatusLabel } from '../../utils/translationUtils';

const NotificationBell = () => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const navigate = useNavigate();
    const { user } = useAuthStore();

    useEffect(() => {
        if (user) {
            const fetchNotifications = async () => {
                try {
                    const data = await notificationService.getNotifications(1, 10);
                    setNotifications(data.data.notifications);
                    setUnreadCount(data.data.unreadCount);
                } catch (error) {
                    console.error('Failed to fetch notifications', error);
                }
            };

            fetchNotifications();

            // Listen for new notifications via socket
            socketService.connect(user.id);
            
    const handleNewNotification = (notification: Notification) => {
                const audio = new Audio('/notification.mp3'); 
                audio.play().catch(() => {});
                
                // Show toast notification
                toast.info(notification.message, {
                    position: "bottom-left",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    onClick: () => {
                        if (notification.relatedRequestId) {
                            navigate(`/requests/${notification.relatedRequestId}`);
                        }
                    }
                });
                
                setUnreadCount(prev => prev + 1);
                setNotifications(prev => [notification, ...prev]);
            };

            socketService.onNotification(handleNewNotification);

            return () => {
                 socketService.off('notification');
            };
        }
    }, [user, navigate]);


    const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleMarkAsRead = async (notification: Notification) => {
        if (!notification.isRead) {
            try {
                await notificationService.markAsRead(notification.id);
                setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (error) {
                console.error(error);
            }
        }
        
        if (notification.relatedRequestId) {
            navigate(`/requests/${notification.relatedRequestId}`);
            handleClose();
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error(error);
        }
    };



    const handleDeleteAll = async () => {
        if (!window.confirm('هل أنت متأكد من حذف جميع الإشعارات؟')) return;
        try {
            await notificationService.deleteAllNotifications();
            setNotifications([]);
            setUnreadCount(0);
        } catch (error) {
            console.error(error);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'SUCCESS': return <CheckCircle color="success" fontSize="small" />;
            case 'WARNING': return <Warning color="warning" fontSize="small" />;
            case 'ERROR': return <ErrorIcon color="error" fontSize="small" />;
            default: return <Info color="primary" fontSize="small" />;
        }
    };

    return (
        <>
            <IconButton onClick={handleOpen} sx={{ color: 'inherit' }}>
                <Badge badgeContent={unreadCount} color="error">
                    {unreadCount > 0 ? <NotificationsActive /> : <Notifications />}
                </Badge>
            </IconButton>

            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: { 
                        width: 360, 
                        maxHeight: 500, 
                        borderRadius: '24px', 
                        boxShadow: '0 12px 48px rgba(0,0,0,0.12)',
                        overflow: 'hidden',
                        mt: 1.5,
                        border: '1px solid',
                        borderColor: 'divider'
                    }
                }}
            >
                <Box p={2.5} display="flex" justifyContent="space-between" alignItems="center" sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="h6" fontWeight="800" color="text.primary" sx={{ fontSize: '1.1rem' }}>الإشعارات</Typography>
                        {unreadCount > 0 && (
                            <Box sx={{ bgcolor: 'error.main', color: 'white', px: 1, py: 0.2, borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                {unreadCount} جديد
                            </Box>
                        )}
                    </Box>
                    <Box display="flex" gap={1}>
                        {unreadCount > 0 && (
                            <IconButton 
                                size="small" 
                                onClick={handleMarkAllRead}
                                title="تحديد الكل كمقروء"
                                sx={{ 
                                    color: 'primary.main', 
                                    bgcolor: 'primary.lighter', 
                                    '&:hover': { bgcolor: 'primary.soft' },
                                    width: 32,
                                    height: 32,
                                    borderRadius: '10px'
                                }}
                            >
                                <DoneAll fontSize="small" />
                            </IconButton>
                        )}
                        {notifications.length > 0 && (
                            <IconButton 
                                size="small" 
                                onClick={handleDeleteAll}
                                title="حذف الكل"
                                sx={{ 
                                    color: 'error.main', 
                                    bgcolor: 'error.lighter', 
                                    '&:hover': { bgcolor: 'error.soft' },
                                    width: 32,
                                    height: 32,
                                    borderRadius: '10px'
                                }}
                            >
                                <DeleteSweep fontSize="small" />
                            </IconButton>
                        )}
                    </Box>
                </Box>
                <Divider />
                
                <List sx={{ p: 0, maxHeight: 400, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                        <Box p={6} textAlign="center" display="flex" flexDirection="column" alignItems="center" gap={1.5}>
                            <Box sx={{ 
                                width: 64,
                                height: 64,
                                borderRadius: '50%', 
                                bgcolor: 'grey.50', 
                                color: 'grey.300',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Notifications sx={{ fontSize: 32 }} />
                            </Box>
                            <Typography color="text.secondary" variant="body2" fontWeight="500">لا توجد إشعارات جديدة</Typography>
                        </Box>
                    ) : (
                        notifications.map((notification) => (
                            <Box 
                                key={notification.id}
                                sx={{ 
                                    position: 'relative',
                                    '&:hover .delete-btn': { opacity: 1 },
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    bgcolor: notification.isRead ? 'transparent' : 'rgba(37, 99, 235, 0.04)',
                                    transition: 'all 0.2s',
                                    '&:last-child': { borderBottom: 'none' }
                                }}
                            >
                                <ListItemButton 
                                    alignItems="flex-start" 
                                    onClick={() => handleMarkAsRead(notification)}
                                    sx={{ p: 2.5, gap: 2 }}
                                >
                                    <Box sx={{ 
                                        minWidth: 44,
                                        width: 44,
                                        height: 44,
                                        borderRadius: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        bgcolor: notification.isRead ? 'grey.100' : 'white',
                                        boxShadow: notification.isRead ? 'none' : '0 4px 12px rgba(0,0,0,0.05)',
                                        mt: 0.5
                                    }}>
                                        {getIcon(notification.type)}
                                    </Box>
                                    
                                    <Box flex={1}>
                                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
                                            <Typography variant="subtitle2" fontWeight={notification.isRead ? 600 : 800} color="text.primary" sx={{ lineHeight: 1.3 }}>
                                                {notification.relatedRequest?.title || notification.title}
                                            </Typography>
                                            {!notification.isRead && (
                                                <Box sx={{ 
                                                    width: 8, 
                                                    height: 8, 
                                                    borderRadius: '50%', 
                                                    bgcolor: 'primary.main',
                                                    flexShrink: 0,
                                                    mt: 0.8,
                                                    boxShadow: '0 0 0 2px rgba(37, 99, 235, 0.2)'
                                                }} />
                                            )}
                                        </Box>
                                        
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.85rem', lineHeight: 1.5 }}>
                                            {notification.relatedRequest ? getStatusLabel(notification.relatedRequest.status) : notification.message}
                                        </Typography>
                                        
                                        <Typography variant="caption" color="text.disabled" display="block" sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                                            {formatDateTime(notification.createdAt)}
                                        </Typography>
                                    </Box>
                                </ListItemButton>
                            </Box>
                        ))
                    )}
                </List>
            </Popover>
        </>
    );
};

export default NotificationBell;
