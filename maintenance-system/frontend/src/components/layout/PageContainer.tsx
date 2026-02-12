import React, { useState } from 'react';
import { Box, Container, Fab, Typography } from '@mui/material';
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
            p: { xs: 2, sm: 3, md: 4 }, // Added responsive padding to main content area
          }}
        >
          <Container
            maxWidth={maxWidth}
            sx={{
              flex: 1,
              mb: { xs: 4, md: 6 }, // Add space between content and footer
              // Removed py and px from Container as padding is now on the main Box
            }}
          >
            {children}
          </Container>

          {/* Footer */}
          <Box
            component="footer"
            sx={{
              py: { xs: 3, md: 4 },
              px: 2,
              mt: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: '900px',
                p: { xs: 2.5, md: 3 },
                borderRadius: '24px',
                background: 'rgba(255, 255, 255, 0.5)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(229, 231, 235, 0.5)',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box sx={{ textAlign: { xs: 'center', md: 'right' } }}>
                <Typography 
                    variant="subtitle2" 
                    sx={{ 
                        fontWeight: 800, 
                        color: 'primary.dark', 
                        fontSize: '0.95rem',
                        letterSpacing: -0.2
                    }}
                >
                  المستشفى الأهلي - الخليل
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, opacity: 0.8 }}>
                  دائرة الهندسة والصيانة
                </Typography>
              </Box>

              <Box 
                sx={{ 
                  display: 'flex', 
                  gap: { xs: 2, md: 3 }, 
                  flexWrap: 'wrap', 
                  justifyContent: 'center'
                }}
              >
                {[
                  { icon: '📞', text: '+970-2-229-247' },
                  { icon: '📧', text: 'info@ahli.org' },
                  { icon: '🌐', text: 'ahli.org' }
                ].map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <Typography sx={{ fontSize: '1rem', filter: 'grayscale(0.5)' }}>{item.icon}</Typography>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.75rem', color: 'text.secondary' }}>
                      {item.text}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
            
            <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600, fontSize: '0.65rem' }}>
              &copy; {new Date().getFullYear()} جميع الحقوق محفوظة للدائرة الهندسية
            </Typography>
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
            bottom: { xs: 32, sm: 24 }, // Slightly higher on mobile to avoid overlap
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
