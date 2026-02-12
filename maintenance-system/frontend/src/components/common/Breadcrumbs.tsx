import { Box, Breadcrumbs as MuiBreadcrumbs, Typography, Link } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { NavigateNext, Home } from '@mui/icons-material';

/**
 * Breadcrumbs Component
 * Displays navigation path for better UX
 */
const Breadcrumbs = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Define route names in Arabic
    const routeNames: Record<string, string> = {
        '/': 'الرئيسية',
        '/create-request': 'طلب صيانة جديد',
        '/admin/analytics': 'التحليلات',
        '/admin/inventory': 'إدارة المخزون',
        '/admin/users': 'إدارة المستخدمين',
        '/admin/schedule': 'جدولة الصيانة',
        '/requests': 'الطلبات',
    };

    // Split path and filter empty strings
    const pathnames = location.pathname.split('/').filter((x) => x);

    // Don't show breadcrumbs on home page
    if (location.pathname === '/') {
        return null;
    }

    return (
        <Box sx={{ mb: 3 }}>
            <MuiBreadcrumbs 
                separator={<NavigateNext fontSize="small" />}
                sx={{
                    '& .MuiBreadcrumbs-separator': {
                        mx: 0.5,
                    },
                }}
            >
                {/* Home */}
                <Link
                    component="button"
                    onClick={() => navigate('/')}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        color: 'text.secondary',
                        textDecoration: 'none',
                        cursor: 'pointer',
                        '&:hover': {
                            color: 'primary.main',
                            textDecoration: 'underline',
                        },
                    }}
                >
                    <Home fontSize="small" />
                    <Typography variant="body2">الرئيسية</Typography>
                </Link>

                {/* Build path */}
                {pathnames.map((_, index) => {
                    const last = index === pathnames.length - 1;
                    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                    const routeName = routeNames[to] || pathnames[index];

                    return last ? (
                        <Typography key={to} variant="body2" color="text.primary" fontWeight="600">
                            {routeName}
                        </Typography>
                    ) : (
                        <Link
                            key={to}
                            component="button"
                            onClick={() => navigate(to)}
                            sx={{
                                color: 'text.secondary',
                                textDecoration: 'none',
                                cursor: 'pointer',
                                '&:hover': {
                                    color: 'primary.main',
                                    textDecoration: 'underline',
                                },
                            }}
                        >
                            <Typography variant="body2">{routeName}</Typography>
                        </Link>
                    );
                })}
            </MuiBreadcrumbs>
        </Box>
    );
};

export default Breadcrumbs;
