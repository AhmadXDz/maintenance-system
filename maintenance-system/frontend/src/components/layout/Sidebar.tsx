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
          minHeight: 80,
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              p: 1,
              borderRadius: '12px',
              display: 'flex',
              border: '1px solid rgba(255,255,255,0.3)'
            }}
          >
            <LocalHospital sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight="800" sx={{ lineHeight: 1.2 }}>
              نظام الصيانة
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8, fontWeight: 500 }}>
              المستشفى الأهلي
            </Typography>
          </Box>
        </Box>
        {isMobile && (
          <IconButton 
            onClick={onClose} 
            sx={{ 
              color: 'white',
              bgcolor: 'rgba(255,255,255,0.1)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
            }}
          >
            <ChevronRight />
          </IconButton>
        )}
      </Box>

      {/* القائمة */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 3 }}>
        <Typography 
            variant="overline" 
            sx={{ 
                px: 2, 
                mb: 1, 
                display: 'block', 
                color: 'text.secondary', 
                fontWeight: 700,
                letterSpacing: 1.2
            }}
        >
            القائمة الرئيسية
        </Typography>
        <List sx={{ px: 0 }}>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    borderRadius: '12px',
                    py: 1.2,
                    backgroundColor: isActive ? 'primary.light' : 'transparent',
                    color: isActive ? 'primary.main' : 'text.primary',
                    '&:hover': {
                      backgroundColor: isActive ? 'primary.light' : 'action.hover',
                    },
                    border: isActive ? '1px solid' : '1px solid transparent',
                    borderColor: 'primary.main',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? 'primary.main' : 'text.secondary',
                      minWidth: 42,
                      '& svg': { fontSize: 22 }
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 800 : 600,
                      fontSize: '0.925rem',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ opacity: 0.6 }} />

      {/* Footer */}
      <Box sx={{ p: 2.5, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, opacity: 0.7 }}>
            دائرة الهندسة والصيانة
            <Box component="span" sx={{ display: 'block', mt: 0.5, fontSize: '0.7rem' }}>
                الإصدار 1.0.2
            </Box>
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
