import React from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  useMediaQuery,
  useTheme,
  IconButton,
  Tooltip,
  Badge,
  Avatar,
} from '@mui/material';
import {
  Dashboard,
  Assignment,
  Inventory,
  People,
  Analytics,
  Schedule,
  Close,
  AccountCircle,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../theme';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  variant?: 'permanent' | 'temporary';
  pendingTechCount?: number;
}

const SIDEBAR_WIDTH = 252;

const getRoleLabel = (role: string) => {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    ADMIN:      { label: 'مسؤول النظام', color: '#7C3AED', bg: '#EDE9FE' },
    TECHNICIAN: { label: 'فني صيانة',    color: colors.primary.dark, bg: '#DBEAFE' },
    EMPLOYEE:   { label: 'موظف',          color: '#0369A1', bg: '#E0F2FE' },
  };
  return map[role] || { label: role, color: colors.primary.dark, bg: '#DBEAFE' };
};

const getInitials = (name: string = '') => {
  const p = name.trim().split(' ');
  return p.length >= 2 ? p[0][0] + p[1][0] : (p[0]?.[0] ?? '؟');
};

const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  variant = 'temporary',
  pendingTechCount = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { user } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const menuItems = React.useMemo(() => {
    const base = [
      { text: 'لوحة التحكم',   icon: <Dashboard />,  path: '/' },
      { text: 'طلبات الصيانة', icon: <Assignment />, path: '/requests' },
    ];

    if (user?.role === 'TECHNICIAN') {
      return [
        ...base,
        { text: 'قطع الغيار',   icon: <Inventory />, path: '/admin/inventory' },
        { text: 'جدول الصيانة', icon: <Schedule />,  path: '/admin/schedules' },
        { text: 'الملف الشخصي',  icon: <AccountCircle />, path: '/profile' },
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        ...base,
        { text: 'التحليلات والتقارير', icon: <Analytics />,      path: '/admin/analytics' },
        {
          text: 'إدارة المستخدمين',
          icon: <People />,
          path: '/admin/users',
          badge: pendingTechCount,
        },
        { text: 'إدارة المخزون',  icon: <Inventory />,     path: '/admin/inventory' },
        { text: 'جدولة الصيانة', icon: <Schedule />,      path: '/admin/schedules' },
        { text: 'الملف الشخصي',  icon: <AccountCircle />, path: '/profile' },
      ];
    }

    return base;
  }, [user, pendingTechCount]);

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const isActive = (path: string) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname === path || location.pathname.startsWith(path + '/');

  const roleInfo = user ? getRoleLabel(user.role) : null;

  const drawerContent = (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 55%, #F0F4F8 100%)',
        borderLeft: '1px solid #E2E8F0',
        overflowX: 'hidden',
      }}
    >
      {/* ── User Card ── */}
      <Box
        sx={{
          px: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
          minHeight: 64,
          flexShrink: 0,
          borderBottom: '1px solid #E2E8F0',
          bgcolor: 'rgba(255,255,255,0.9)',
        }}
      >
        <Box display="flex" alignItems="center" gap={1.25}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              fontSize: '0.8rem',
              fontWeight: 700,
              fontFamily: "'Cairo', sans-serif",
              background: colors.gradients.primary,
              flexShrink: 0,
              boxShadow: '0 3px 10px rgba(15, 111, 191, 0.25)',
            }}
          >
            {getInitials(user?.fullName || user?.username || '')}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontFamily: "'Cairo', sans-serif",
                fontWeight: 700,
                fontSize: '0.82rem',
                color: '#0F172A',
                lineHeight: 1.2,
              }}
            >
              {user?.fullName || user?.username}
            </Typography>
            {roleInfo && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 0.75,
                  py: 0.15,
                  mt: 0.25,
                  borderRadius: '4px',
                  bgcolor: roleInfo.bg,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "'Tajawal', sans-serif",
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: roleInfo.color,
                    lineHeight: 1,
                  }}
                >
                  {roleInfo.label}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        {isMobile && (
          <IconButton
            onClick={onClose}
            size="small"
            sx={{ color: '#94A3B8', '&:hover': { bgcolor: '#F1F5F9' }, flexShrink: 0 }}
          >
            <Close fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* ── Navigation Section ── */}
      <Box sx={{ px: 1.5, py: 2, flex: 1, overflowY: 'auto' }}>
        <Typography
          sx={{
            fontFamily: "'Cairo', sans-serif",
            fontSize: '0.65rem',
            fontWeight: 700,
            color: '#94A3B8',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            px: 1.5,
            mb: 1,
          }}
        >
          القائمة الرئيسية
        </Typography>

        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {menuItems.map((item, index) => {
            const active = isActive(item.path);
            const badge = 'badge' in item ? (item.badge as number) : 0;

            return (
              <ListItem key={index} disablePadding>
                <Tooltip title={item.text} placement="left" arrow disableHoverListener={!isMobile}>
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      borderRadius: '10px',
                      py: 1.1,
                      px: 1.5,
                      position: 'relative',
                      backgroundColor: active
                        ? 'rgba(15, 111, 191, 0.08)'
                        : 'transparent',
                      color: active ? colors.primary.dark : '#475569',
                      transition: 'all 0.18s ease',
                      '&:hover': {
                        backgroundColor: active
                          ? 'rgba(15, 111, 191, 0.12)'
                          : 'rgba(15, 23, 42, 0.04)',
                        color: active ? colors.primary.dark : '#0F172A',
                      },
                      // Active gradient indicator on right (RTL)
                      '&::before': active
                        ? {
                            content: '""',
                            position: 'absolute',
                            right: 0,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '3px',
                            height: '62%',
                            borderRadius: '4px 0 0 4px',
                            background: colors.gradients.primary,
                          }
                        : {},
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 36,
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: active
                            ? 'rgba(15, 111, 191, 0.12)'
                            : 'transparent',
                          transition: 'all 0.18s ease',
                          '& svg': {
                            fontSize: 18,
                            color: active ? colors.primary.main : '#94A3B8',
                            transition: 'color 0.18s ease',
                          },
                        }}
                      >
                        {badge > 0 ? (
                          <Badge
                            badgeContent={badge > 99 ? '99+' : badge}
                            color="error"
                            sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', minWidth: 16, height: 16 } }}
                          >
                            {item.icon}
                          </Badge>
                        ) : (
                          item.icon
                        )}
                      </Box>
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontFamily: "'Cairo', sans-serif",
                        fontWeight: active ? 700 : 600,
                        fontSize: '0.855rem',
                        lineHeight: 1.4,
                      }}
                    />
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* ── Sidebar Footer ── */}
      <Divider sx={{ borderColor: '#E2E8F0' }} />
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: '#22C55E',
            boxShadow: '0 0 0 2px rgba(34, 197, 94, 0.25)',
          }}
        />
        <Typography
          sx={{
            fontFamily: "'Tajawal', sans-serif",
            fontSize: '0.7rem',
            color: '#94A3B8',
            letterSpacing: '0.03em',
          }}
        >
          نظام الصيانة الهندسية — v1.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={variant === 'permanent' ? true : open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: variant === 'permanent' ? SIDEBAR_WIDTH : 0,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
          border: 'none',
          boxShadow:
            variant === 'temporary'
              ? '4px 0 24px rgba(15, 23, 42, 0.10)'
              : 'none',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export const SIDEBAR_DRAWER_WIDTH = SIDEBAR_WIDTH;
export default Sidebar;
