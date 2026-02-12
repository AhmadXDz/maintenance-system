import React, { useState } from 'react';
import { Box, Container, Fab } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import HospitalHeader from './HospitalHeader';
import Sidebar from './Sidebar';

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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // إخفاء الشريط الجانبي للموظفين
  const shouldShowSidebar = showSidebar && user?.role !== 'EMPLOYEE';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
      {/* Header */}
      {showHeader && <HospitalHeader />}

      {/* Main Content with Sidebar */}
      <Box sx={{ display: 'flex', flex: 1, position: 'relative' }}>
        {/* Sidebar */}
        {shouldShowSidebar && (
          <Sidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            variant="temporary"
          />
        )}

        {/* Main Content Area */}
        <Box
          component="main"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 'calc(100vh - 80px)',
            transition: 'margin 0.3s ease',
          }}
        >
          <Container
            maxWidth={maxWidth}
            sx={{
              flex: 1,
              py: 4,
              px: { xs: 2, sm: 3, md: 4 },
            }}
          >
            {children}
          </Container>

          {/* Footer */}
          <Box
            component="footer"
            sx={{
              py: 3,
              px: 4,
              mt: 'auto',
              borderTop: '1px solid',
              borderColor: 'divider',
              background: 'linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              <Box>
                <Box sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                  المستشفى الأهلي - الخليل
                </Box>
                <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  دائرة الهندسة والصيانة | جمعية أصدقاء المريض
                </Box>
              </Box>
              <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                <Box sx={{ fontSize: '0.875rem', color: 'text.secondary', mb: 0.5 }}>
                  📞 +970-2-229-2247
                </Box>
                <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  📧 info@ahli.org | 🌐 www.ahli.org
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Floating Menu Button */}
      {shouldShowSidebar && !sidebarOpen && (
        <Fab
          color="primary"
          aria-label="menu"
          onClick={handleSidebarToggle}
          sx={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            zIndex: 1200,
            boxShadow: '0 4px 16px rgba(5, 150, 105, 0.3)',
            '&:hover': {
              boxShadow: '0 6px 20px rgba(5, 150, 105, 0.4)',
            },
          }}
        >
          <MenuIcon />
        </Fab>
      )}
    </Box>
  );
};

export default PageContainer;
