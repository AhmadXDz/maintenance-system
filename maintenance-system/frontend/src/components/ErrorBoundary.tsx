import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Box, Typography, Button, Container, Paper } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <Container component="main" maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h4" component="h1" gutterBottom color="error">
              عذراً، حدث خطأ ما!
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              واجه التطبيق خطأ غير متوقع. يرجى محاولة تحديث الصفحة.
            </Typography>
            {import.meta.env.MODE === 'development' && this.state.error && (
              <Box component="pre" sx={{ 
                mt: 2, 
                mb: 3, 
                p: 2, 
                bgcolor: 'grey.100', 
                borderRadius: 1, 
                overflow: 'auto',
                textAlign: 'left',
                fontSize: '0.875rem'
              }}>
                {this.state.error.toString()}
              </Box>
            )}
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<RefreshIcon />}
              onClick={this.handleReload}
              sx={{ mt: 2 }}
            >
              تحديث الصفحة
            </Button>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
