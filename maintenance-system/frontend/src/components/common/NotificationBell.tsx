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
    ListItemIcon,
    ListItemButton,
    ListItemText
} from '@mui/material';
import { Notifications, NotificationsActive, DoneAll, Info, CheckCircle, Warning, Error as ErrorIcon, Delete, DeleteSweep } from '@mui/icons-material';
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

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        try {
            await notificationService.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
            // Update unread count if the deleted one was unread
            const deleted = notifications.find(n => n.id === id);
            if (deleted && !deleted.isRead) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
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
                        width: 320, 
                        maxHeight: 480, 
                        borderRadius: '20px', 
                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                        overflow: 'hidden',
                        mt: 1.5
                    }
                }}
            >
                <Box p={2} display="flex" justifyContent="space-between" alignItems="center" bgcolor="background.paper" borderBottom="1px solid" borderColor="divider">
                    <Typography variant="subtitle1" fontWeight="800" color="text.primary" sx={{ fontSize: '1rem' }}>الإشعارات</Typography>
                    <Box display="flex" gap={0.5}>
                        {unreadCount > 0 && (
                            <IconButton 
                                size="small" 
                                onClick={handleMarkAllRead}
                                title="تحديد الكل كمقروء"
                                sx={{ color: 'primary.main', bgcolor: 'primary.lighter', '&:hover': { bgcolor: 'primary.soft' } }}
                            >
                                <DoneAll fontSize="small" />
                            </IconButton>
                        )}
                        {notifications.length > 0 && (
                            <IconButton 
                                size="small" 
                                onClick={handleDeleteAll}
                                title="حذف الكل"
                                sx={{ color: 'error.main', bgcolor: 'error.lighter', '&:hover': { bgcolor: 'error.soft' } }}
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
                            <React.Fragment key={notification.id}>
                                <ListItemButton 
                                    alignItems="flex-start" 
                                    onClick={() => handleMarkAsRead(notification)}
                                    sx={{ 
                                        p: 2,
                                        bgcolor: notification.isRead ? 'transparent' : 'rgba(37, 99, 235, 0.03)',
                                        transition: '0.2s',
                                        '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' }
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 48, mt: 0.5 }}>
                                        <Box sx={{ 
                                            p: 1, 
                                            borderRadius: '12px', 
                                            bgcolor: notification.isRead ? 'grey.50' : 'primary.lighter',
                                            display: 'flex'
                                        }}>
                                            {getIcon(notification.type)}
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={
                                            <Typography variant="subtitle2" fontWeight={notification.isRead ? 600 : 800} color="text.primary" sx={{ fontSize: '0.85rem' }}>
                                                {notification.relatedRequest?.title || notification.title}
                                            </Typography>
                                        }
                                        secondary={
                                            <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                                                <Typography variant="body2" color="primary.main" fontWeight="600" component="span" sx={{ fontSize: '0.75rem', display: 'block' }}>
                                                    {notification.relatedRequest ? getStatusLabel(notification.relatedRequest.status) : notification.message}
                                                </Typography>
                                                <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>
                                                    {formatDateTime(notification.createdAt)}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                    {!notification.isRead && (
                                        <Box sx={{ 
                                            width: 8, 
                                            height: 8, 
                                            borderRadius: '50%', 
                                            bgcolor: 'primary.main', 
                                            mt: 1, 
                                            ml: 1,
                                            boxShadow: '0 0 10px rgba(37, 99, 235, 0.4)'
                                        }} />
                                    )}
                                    <IconButton 
                                        size="small" 
                                        onClick={(e) => handleDelete(e, notification.id)}
                                        sx={{ 
                                            mt: 0.5, 
                                            ml: 1, 
                                            opacity: 0.4,
                                            '&:hover': { opacity: 1, color: 'error.main', bgcolor: 'error.lighter' } 
                                        }}
                                    >
                                        <Delete sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </ListItemButton>
                                <Divider component="li" />
                            </React.Fragment>
                        ))
                    )}
                </List>
            </Popover>
        </>
    );
};

export default NotificationBell;
