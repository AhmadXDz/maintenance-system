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
} from '@mui/material';
import { 
    Dashboard,
    Assignment, 
    Inventory, 
    People,
    Analytics,
    Schedule,
    Settings,
    ChevronRight,
    LocalHospital
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  variant?: 'permanent' | 'temporary';
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose, variant = 'temporary' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { user } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const menuItems = React.useMemo(() => {
    const baseItems = [
      { text: 'لوحة التحكم', icon: <Dashboard />, path: '/' },
      { text: 'طلبات الصيانة', icon: <Assignment />, path: '/requests' },
    ];

    if (user?.role === 'TECHNICIAN') {
      return [
        ...baseItems,
        { text: 'قطع الغيار', icon: <Inventory />, path: '/admin/inventory' },
        { text: 'جدول الصيانة', icon: <Schedule />, path: '/admin/schedules' },
      ];
    }

    if (user?.role === 'ADMIN') {
      return [
        ...baseItems,
        { text: 'التحليلات', icon: <Analytics />, path: '/admin/analytics' },
        { text: 'إدارة المستخدمين', icon: <People />, path: '/admin/users' },
        { text: 'إدارة المخزون', icon: <Inventory />, path: '/admin/inventory' },
        { text: 'إدارة الجدولة', icon: <Schedule />, path: '/admin/schedules' },
        { text: 'الملف الشخصي', icon: <Settings />, path: '/profile' },
      ];
    }

    return baseItems;
  }, [user]);

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const drawerWidth = 260;

  const content = (
    <Box
      sx={{
        width: drawerWidth,
        height: '100%',
        background: 'linear-gradient(180deg, #f9fafb 0%, #ffffff 100%)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <LocalHospital sx={{ fontSize: 28 }} />
          <Box>
            <Typography variant="subtitle2" fontWeight="700">
              دائرة الصيانة
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              المستشفى الأهلي
            </Typography>
          </Box>
        </Box>
        {isMobile && (
          <IconButton onClick={onClose} sx={{ color: 'white' }}>
            <ChevronRight />
          </IconButton>
        )}
      </Box>

      {/* القائمة */}
      <List sx={{ flex: 1, px: 1, py: 2 }}>
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  backgroundColor: isActive ? 'primary.main' : 'transparent',
                  color: isActive ? 'white' : 'text.primary',
                  '&:hover': {
                    backgroundColor: isActive ? 'primary.dark' : 'action.hover',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive ? 'white' : 'primary.main',
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 700 : 600,
                    fontSize: '0.95rem',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />

      {/* Footer */}
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          نظام إدارة الصيانة v1.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Better mobile performance
      }}
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          border: 'none',
          boxShadow: variant === 'permanent' ? '2px 0 8px rgba(0,0,0,0.05)' : 'none',
        },
      }}
    >
      {content}
    </Drawer>
  );
};

export default Sidebar;
