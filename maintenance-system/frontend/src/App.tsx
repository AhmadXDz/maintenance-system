import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import rtlPlugin from 'stylis-plugin-rtl';
import { prefixer } from 'stylis';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import theme from './theme/theme';

import AppRoutes from './AppRoutes';
import { useAuthStore } from './store/authStore';
import ErrorBoundary from './components/ErrorBoundary';

// إنشاء كاش لدعم RTL
const cacheRtl = createCache({
  key: 'muirtl',
  stylisPlugins: [prefixer, rtlPlugin],
});

// إعداد QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    console.log("App component rendered. IsAuthenticated:", isAuthenticated, "User:", user);
  }, [isAuthenticated, user]);

  return (
    <ErrorBoundary>
      <CacheProvider value={cacheRtl}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ThemeProvider>
        </QueryClientProvider>
      </CacheProvider>
      <ToastContainer position="top-left" rtl />
    </ErrorBoundary>
  );
}

export default App;
