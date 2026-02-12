import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  Divider,
  Stack,
  Chip,
} from '@mui/material';
import {
  Logout,
  Person,
  Phone,
  LocationOn,

} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import NotificationBell from '../common/NotificationBell';

interface HospitalHeaderProps {
  showFullInfo?: boolean;
}

const HospitalHeader: React.FC<HospitalHeaderProps> = ({ showFullInfo = true }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleProfile = () => {
    navigate('/profile');
    handleClose();
  };

  const getRoleLabel = (role: string) => {
    const roleMap: Record<string, { label: string; color: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' }> = {
      ADMIN: { label: 'مدير', color: 'error' },
      TECHNICIAN: { label: 'فني', color: 'primary' },
      EMPLOYEE: { label: 'موظف', color: 'info' },
    };
    return roleMap[role] || { label: role, color: 'info' };
  };

  return (
    <AppBar
      position="sticky"
      elevation={1}
      sx={{
        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        color: 'white',
        width: { xs: '95%', md: '80%' },
        mx: 'auto',
        top: { xs: 8, md: 16 },
        borderRadius: { xs: 3, md: 4 },
        boxShadow: { xs: '0 4px 16px rgba(5, 150, 105, 0.15)', md: '0 8px 32px rgba(5, 150, 105, 0.2)' },
        mb: { xs: 3, md: 4 }, // Add margin bottom to separate from content
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', py: { xs: 0.5, md: 1 }, minHeight: { xs: 56, md: 64 } }}>
        {/* معلومات المستشفى - يسار */}
        <Box display="flex" alignItems="center" gap={{ xs: 1, md: 2 }}>
          {/* الشعار */}
          <Box
            component="img"
            src="/hospital-logo-ahli.png"
            alt="شعار المستشفى الأهلي"
            sx={{
              width: { xs: 36, md: 50 },
              height: { xs: 36, md: 50 },
              objectFit: 'contain',
              borderRadius: '50%',
            }}
            onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
              e.currentTarget.style.display = 'none';
            }}
          />

          {/* اسم المستشفى */}
          <Box>
            <Typography
              variant="h6"
              fontWeight="800"
              sx={{
                fontSize: { xs: '0.9rem', md: '1.25rem' },
                lineHeight: 1.2,
              }}
            >
              المستشفى الأهلي - الخليل
            </Typography>
            {showFullInfo && (
              <Stack
                direction="row"
                spacing={2}
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  mt: 0.5,
                }}
              >
                <Box display="flex" alignItems="center" gap={0.5}>
                  <LocationOn sx={{ fontSize: 14 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    فلسطين، الخليل
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Phone sx={{ fontSize: 14 }} />
                  <Typography variant="caption" sx={{ opacity: 0.9 }} dir="ltr">
                    +970-2-229-247
                  </Typography>
                </Box>
              </Stack>
            )}
          </Box>
        </Box>

        {/* اسم النظام - وسط */}
        <Box sx={{ display: { xs: 'none', lg: 'block' }, textAlign: 'center' }}>
          <Typography variant="h6" fontWeight="700">
            نظام إدارة الصيانة
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.9 }}>
            دائرة الهندسة والصيانة
          </Typography>
        </Box>

        {/* معلومات المستخدم - يمين */}
        <Box display="flex" alignItems="center" gap={1}>
          {/* Notifications */}
          <NotificationBell />

          {/* للموظفين: فقط زر تسجيل خروج */}
          {user?.role === 'EMPLOYEE' ? (
            <Tooltip title="تسجيل الخروج">
              <IconButton onClick={handleLogout} sx={{ color: 'white' }}>
                <Logout />
              </IconButton>
            </Tooltip>
          ) : (
            <>
              {/* لباقي المستخدمين: القائمة المنسدلة */}
              {user && (
                <>
                  <Tooltip title="القائمة">
                    <IconButton onClick={handleMenu} sx={{ color: 'white' }}>
                      <Avatar
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.2)',
                          width: 40,
                          height: 40,
                          border: '2px solid white',
                        }}
                      >
                        <Person />
                      </Avatar>
                    </IconButton>
                  </Tooltip>

                  <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                    <Typography variant="body2" fontWeight="600">
                      {user.fullName || user.username}
                    </Typography>
                    <Chip
                      {...getRoleLabel(user.role)}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.7rem',
                        bgcolor: 'rgba(255,255,255,0.25)',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                  </Box>
                </>
              )}

              {/* القائمة المنسدلة */}
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                  sx: {
                    mt: 1,
                    minWidth: 220,
                    borderRadius: 2,
                  },
                }}
              >
                {user && (
                    <MenuItem disabled sx={{ opacity: '1 !important', cursor: 'default', bgcolor: 'transparent !important' }}>
                      <Box sx={{ width: '100%' }}>
                        <Typography variant="subtitle2" fontWeight="600">
                          {user.fullName || user.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {user.email || 'لا يوجد بريد إلكتروني'}
                        </Typography>
                        <Box mt={0.5}>
                          <Chip {...getRoleLabel(user.role)} size="small" />
                        </Box>
                      </Box>
                    </MenuItem>
                )}
                {user && <Divider />}
                <MenuItem onClick={handleProfile}>
                  <Person sx={{ mr: 1, fontSize: 20 }} />
                  الملف الشخصي
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <Logout sx={{ mr: 1, fontSize: 20 }} />
                  تسجيل الخروج
                </MenuItem>
              </Menu>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default HospitalHeader;
