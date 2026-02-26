
import { useState } from 'react';
import { 
    Box, 
    Typography, 
    Container, 
    Stack,
    Avatar,
    Divider,
    Menu,
    MenuItem,
    ListItemIcon
} from '@mui/material';
import { Logout, Person, KeyboardArrowDown } from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import NotificationBell from '../common/NotificationBell';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleProfile = () => {
        handleClose();
        navigate('/profile');
    };

    const handleLogout = () => {
        handleClose();
        logout();
    };

    return (
        <Box 
            sx={{ 
                bgcolor: 'white', 
                borderBottom: '1px solid', 
                borderColor: 'divider',
                py: { xs: 1.5, sm: 2 },
                mb: { xs: 3, sm: 4, md: 6 },
                position: 'sticky',
                top: 0,
                zIndex: 10,
                boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
            }}
        >
            <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box 
                        display="flex" 
                        alignItems="center" 
                        gap={2} 
                        onClick={() => navigate('/')} 
                        sx={{ cursor: 'pointer' }}
                    >
                        <Avatar 
                            src="/hospital-logo.png" 
                            sx={{ width: { xs: 40, md: 45 }, height: { xs: 40, md: 45 }, bgcolor: 'white', p: 0.5, border: '1px solid #eee' }}
                            imgProps={{ onError: (e) => (e.target as HTMLImageElement).src = 'https://cdn-icons-png.flaticon.com/512/3063/3063176.png' }}
                        />
                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography variant="h6" fontWeight="800" color="primary.dark" sx={{ lineHeight: 1.2 }}>
                                المستشفى الأهلي
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                نظام إدارة الصيانة الهندسية
                            </Typography>
                        </Box>
                    </Box>
                    
                    <Stack direction="row" spacing={1} alignItems="center">
                        <NotificationBell />
                        
                        <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 24, my: 'auto', display: { xs: 'none', sm: 'block' } }} />
                        
                        <Box 
                            onClick={handleClick}
                            sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                cursor: 'pointer',
                                p: { xs: 0.5, sm: 1 },
                                borderRadius: '12px',
                                '&:hover': { bgcolor: 'grey.50' }
                            }}
                        >
                            <Box textAlign="left" sx={{ mr: 1.5, display: { xs: 'none', md: 'block' } }}>
                                <Typography variant="body2" fontWeight="700">{user?.fullName}</Typography>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {user?.role === 'ADMIN' ? 'مسؤول النظام' : user?.role === 'TECHNICIAN' ? 'فني صيانة' : 'موظف'}
                                </Typography>
                            </Box>
                            <KeyboardArrowDown fontSize="small" color="action" />
                        </Box>

                        <Menu
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                            PaperProps={{
                                elevation: 0,
                                sx: {
                                    overflow: 'visible',
                                    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.1))',
                                    mt: 1.5,
                                    borderRadius: '12px',
                                    minWidth: 180,
                                    '&:before': {
                                        content: '""',
                                        display: 'block',
                                        position: 'absolute',
                                        top: 0,
                                        right: 14,
                                        width: 10,
                                        height: 10,
                                        bgcolor: 'background.paper',
                                        transform: 'translateY(-50%) rotate(45deg)',
                                        zIndex: 0,
                                    },
                                },
                            }}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        >
                            <MenuItem onClick={handleProfile}>
                                <ListItemIcon>
                                    <Person fontSize="small" />
                                </ListItemIcon>
                                الملف الشخصي
                            </MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                                <ListItemIcon>
                                    <Logout fontSize="small" color="error" />
                                </ListItemIcon>
                                تسجيل الخروج
                            </MenuItem>
                        </Menu>
                    </Stack>
                </Box>
            </Container>
        </Box>
    );
};

export default Header;
