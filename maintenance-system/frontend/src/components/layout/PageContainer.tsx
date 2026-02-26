import React, { useState } from 'react';
import { Box, Container, Fab, useMediaQuery, useTheme } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import HospitalHeader from './HospitalHeader';
import Sidebar, { SIDEBAR_DRAWER_WIDTH } from './Sidebar';
import { useAuthStore } from '../../store/authStore';

interface PageContainerProps {
  children: React.ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  showSidebar?: boolean;
  showHeader?: boolean;
}

const PageContainer: React.FC<PageContainerProps> = ({
  children,
  maxWidth = 'xl',
  showSidebar = true,
  showHeader = true,
}) => {
  const { user } = useAuthStore();
  const muiTheme = useTheme();
  const isDesktop = useMediaQuery(muiTheme.breakpoints.up('md'));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Employees don't get a sidebar
  const shouldShowSidebar = showSidebar && user?.role !== 'EMPLOYEE';
  // On desktop use permanent sidebar; on mobile use temporary drawer
  const sidebarVariant = isDesktop ? 'permanent' : 'temporary';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: 'column', bgcolor: '#F0F4F8' }}>
      {/* ── Global Header ── */}
      {showHeader && <HospitalHeader />}

      {/* ── Layout: Sidebar + Main ── */}
      <Box sx={{ display: 'flex', flex: 1, position: 'relative' }}>

        {/* Sidebar */}
        {shouldShowSidebar && (
          <Sidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            variant={sidebarVariant}
          />
        )}

        {/* ── Main Content ── */}
        <Box
          component="main"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 'calc(100vh - 64px)',
            // On desktop with permanent sidebar, push right by sidebar width
            marginRight: shouldShowSidebar && isDesktop ? `${SIDEBAR_DRAWER_WIDTH}px` : 0,
            transition: 'margin-right 0.3s ease',
            overflow: 'hidden',
          }}
        >
          <Container
            maxWidth={maxWidth}
            sx={{
              flex: 1,
              py: { xs: 3, sm: 4, md: 5 },
              px: { xs: 2, sm: 3, md: 4 },
            }}
          >
            {children}
          </Container>


        </Box>
      </Box>

      {/* ── Mobile FAB (Sidebar Toggle) ── */}
      {shouldShowSidebar && !isDesktop && !sidebarOpen && (
        <Fab
          color="primary"
          aria-label="القائمة"
          onClick={() => setSidebarOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            zIndex: 1200,
            width: 48,
            height: 48,
            boxShadow: '0 4px 16px rgba(15, 111, 191, 0.35)',
            background: 'linear-gradient(135deg, #0F6FBF 0%, #0A5491 100%)',
            '&:hover': {
              boxShadow: '0 6px 20px rgba(15, 111, 191, 0.5)',
            },
          }}
        >
          <MenuIcon sx={{ fontSize: 22 }} />
        </Fab>
      )}
    </Box>
  );
};

export default PageContainer;
