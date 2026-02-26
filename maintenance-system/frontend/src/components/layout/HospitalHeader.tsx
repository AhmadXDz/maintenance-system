import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Chip,
  alpha,
  IconButton,
} from '@mui/material';
import {
  Logout,
  Person,
  KeyboardArrowDown,
  LocalHospital,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import NotificationBell from '../common/NotificationBell';
import { colors } from '../../theme';

interface HospitalHeaderProps {
  showFullInfo?: boolean;
  onMenuClick?: () => void;
}

const HEADER_HEIGHT = 64;

const getRoleLabel = (role: string): { label: string; color: string; bg: string } => {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    ADMIN:      { label: 'مسؤول النظام', color: '#7C3AED', bg: '#EDE9FE' },
    TECHNICIAN: { label: 'فني صيانة',    color: colors.primary.dark, bg: '#DBEAFE' },
    EMPLOYEE:   { label: 'موظف',          color: '#0369A1', bg: '#E0F2FE' },
  };
  return map[role] || { label: role, color: colors.primary.dark, bg: '#DBEAFE' };
};

const getInitials = (name: string): string => {
  if (!name) return '؟';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return parts[0][0] + parts[1][0];
  return parts[0][0] || '؟';
};

const HospitalHeader: React.FC<HospitalHeaderProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleProfile = () => {
    navigate('/profile');
    handleClose();
  };

  const roleInfo = user ? getRoleLabel(user.role) : null;

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid #E2E8F0',
        color: '#0F172A',
        height: HEADER_HEIGHT,
        zIndex: (theme) => theme.zIndex.drawer + 1,
        // Subtle bottom accent
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, #0F6FBF 0%, #0D7DEA 50%, #3D8FD4 100%)',
          opacity: 0.6,
        },
      }}
    >
      <Toolbar
        sx={{
          height: HEADER_HEIGHT,
          minHeight: `${HEADER_HEIGHT}px !important`,
          px: { xs: 2, sm: 3, md: 4 },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* ── Mobile Menu Button ── */}
        {onMenuClick && (
          <IconButton
            onClick={onMenuClick}
            size="small"
            sx={{
              display: { md: 'none' },
              color: '#64748B',
              bgcolor: '#F1F5F9',
              borderRadius: '8px',
              width: 36,
              height: 36,
              '&:hover': { bgcolor: '#E2E8F0' },
              mr: 0.5,
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
        )}

        {/* ── Logo & Hospital Name ── */}
        <Box
          display="flex"
          alignItems="center"
          gap={1.5}
          onClick={() => navigate('/')}
          sx={{ cursor: 'pointer', flexShrink: 0 }}
        >
          {/* Logo Box */}
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 10px rgba(0,0,0,0.12)',
              border: '1.5px solid #E2E8F0',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'scale(1.06)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.16)',
              },
            }}
          >
            <Box
              component="img"
              src="/hospital-logo-ahli.png"
              alt="شعار المستشفى الأهلي"
              sx={{ width: 36, height: 36, objectFit: 'contain' }}
            />
          </Box>

          {/* Text */}
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography
              sx={{
                fontFamily: "'Cairo', sans-serif",
                fontWeight: 800,
                fontSize: '0.95rem',
                color: '#0F172A',
                lineHeight: 1.2,
                letterSpacing: '-0.01em',
              }}
            >
              المستشفى الأهلي
            </Typography>
            <Typography
              sx={{
                fontFamily: "'Tajawal', sans-serif",
                fontSize: '0.72rem',
                color: '#64748B',
                lineHeight: 1.2,
              }}
            >
              نظام إدارة الصيانة
            </Typography>
          </Box>
        </Box>

        {/* ── Center: System Title (desktop only) ── */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            gap: 1.5,
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LocalHospital sx={{ fontSize: 16, color: colors.primary.main }} />
          </Box>
          <Typography
            sx={{
              fontFamily: "'Cairo', sans-serif",
              fontWeight: 700,
              fontSize: '0.9rem',
              color: '#334155',
              whiteSpace: 'nowrap',
            }}
          >
            نظام إدارة الصيانة الهندسية
          </Typography>
          <Box
            sx={{
              px: 1.5,
              py: 0.3,
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
              border: '1px solid #BFDBFE',
            }}
          >
            <Typography sx={{ fontFamily: "'Cairo', sans-serif", fontSize: '0.7rem', fontWeight: 700, color: colors.primary.main }}>
              المستشفى الأهلي — الخليل
            </Typography>
          </Box>
        </Box>

        {/* ── Right: Notifications + User ── */}
        <Box display="flex" alignItems="center" gap={0.5} sx={{ flexShrink: 0 }}>
          {/* Notifications */}
          <Box sx={{ '& button': { color: '#64748B !important' } }}>
            <NotificationBell />
          </Box>

          <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 24, my: 'auto', borderColor: '#E2E8F0', display: { xs: 'none', sm: 'block' } }} />

          {/* User Section: Logout for Employee, Dropdown for Admin/Tech */}
          <Box
            onClick={user?.role === 'EMPLOYEE' ? handleLogout : handleMenu}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 1.5,
              py: 0.75,
              borderRadius: '10px',
              cursor: 'pointer',
              border: '1px solid transparent',
              transition: 'all 0.18s ease',
              '&:hover': {
                background: user?.role === 'EMPLOYEE' ? '#FFF5F5' : '#F8FAFC',
                border: '1px solid',
                borderColor: user?.role === 'EMPLOYEE' ? '#FECACA' : '#E2E8F0',
                boxShadow: user?.role === 'EMPLOYEE' ? '0 2px 8px rgba(239, 68, 68, 0.08)' : '0 2px 8px rgba(15, 23, 42, 0.06)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                fontSize: '0.78rem',
                fontWeight: 700,
                fontFamily: "'Cairo', sans-serif",
                background: user?.role === 'EMPLOYEE' ? 'linear-gradient(135deg, #EF4444, #DC2626)' : colors.gradients.primary,
                border: `2px solid ${alpha(user?.role === 'EMPLOYEE' ? '#EF4444' : colors.primary.main, 0.2)}`,
                flexShrink: 0,
                boxShadow: user?.role === 'EMPLOYEE' ? '0 2px 8px rgba(239, 68, 68, 0.2)' : '0 2px 8px rgba(15, 111, 191, 0.2)',
              }}
            >
              {user?.role === 'EMPLOYEE' ? <Logout sx={{ fontSize: 18 }} /> : (user ? getInitials(user.fullName || user.username || '') : '؟')}
            </Avatar>

            <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'right' }}>
              {user?.role === 'EMPLOYEE' ? (
                <Typography
                  sx={{ fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#EF4444', lineHeight: 1.2, whiteSpace: 'nowrap' }}
                >
                  تسجيل الخروج
                </Typography>
              ) : (
                <>
                  <Typography
                    sx={{ fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#0F172A', lineHeight: 1.2, whiteSpace: 'nowrap' }}
                  >
                    {user?.fullName || user?.username}
                  </Typography>
                  {roleInfo && (
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: "'Tajawal', sans-serif",
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: roleInfo.color,
                        lineHeight: 1,
                      }}
                    >
                      {roleInfo.label}
                    </Typography>
                  )}
                </>
              )}
            </Box>

            {user?.role !== 'EMPLOYEE' && (
              <KeyboardArrowDown
                sx={{
                  fontSize: 18,
                  color: '#94A3B8',
                  flexShrink: 0,
                  display: { xs: 'none', md: 'block' },
                  transition: 'transform 0.2s ease',
                  transform: anchorEl ? 'rotate(-180deg)' : 'rotate(0deg)',
                }}
              />
            )}
          </Box>

          {/* Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 0,
              sx: {
                mt: 1.5,
                minWidth: 248,
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.06)',
                overflow: 'hidden',
              },
            }}
          >
            {/* User info header */}
            {user && (
              <Box
                sx={{
                  px: 2.5,
                  py: 2,
                  background: 'linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Avatar
                    sx={{
                      width: 42,
                      height: 42,
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      fontFamily: "'Cairo', sans-serif",
                      background: colors.gradients.primary,
                      boxShadow: '0 4px 12px rgba(15, 111, 191, 0.25)',
                    }}
                  >
                    {getInitials(user.fullName || user.username || '')}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontFamily: "'Cairo', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0F172A', lineHeight: 1.3 }}>
                      {user.fullName || user.username}
                    </Typography>
                    {user.email && (
                      <Typography sx={{ fontFamily: "'Tajawal', sans-serif", fontSize: '0.75rem', color: '#64748B', lineHeight: 1.3 }}>
                        {user.email}
                      </Typography>
                    )}
                    {roleInfo && (
                      <Chip
                        label={roleInfo.label}
                        size="small"
                        sx={{
                          mt: 0.5,
                          height: 20,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          fontFamily: "'Cairo', sans-serif",
                          bgcolor: roleInfo.bg,
                          color: roleInfo.color,
                          border: 'none',
                          '& .MuiChip-label': { px: 1 },
                        }}
                      />
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            <Box sx={{ py: 0.75 }}>
              {user?.role !== 'EMPLOYEE' && (
                <>
                  <MenuItem
                    onClick={handleProfile}
                    sx={{
                      py: 1.25,
                      px: 2.5,
                      gap: 1.5,
                      mx: 0.75,
                      borderRadius: '8px',
                      fontFamily: "'Cairo', sans-serif",
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: '#334155',
                      '&:hover': { bgcolor: '#F8FAFC', color: colors.primary.main },
                    }}
                  >
                    <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Person sx={{ fontSize: 16, color: '#94A3B8' }} />
                    </Box>
                    الملف الشخصي
                  </MenuItem>
                  <Divider sx={{ my: 0.75, mx: 2, borderColor: '#F1F5F9' }} />
                </>
              )}
              <MenuItem
                onClick={handleLogout}
                sx={{
                  py: 1.25,
                  px: 2.5,
                  gap: 1.5,
                  mx: 0.75,
                  borderRadius: '8px',
                  fontFamily: "'Cairo', sans-serif",
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: '#EF4444',
                  '&:hover': { bgcolor: '#FFF5F5' },
                }}
              >
                <Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Logout sx={{ fontSize: 16, color: '#EF4444' }} />
                </Box>
                تسجيل الخروج
              </MenuItem>
            </Box>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export type { HospitalHeaderProps };
export default HospitalHeader;
