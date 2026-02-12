import { createTheme, type ThemeOptions } from "@mui/material/styles";

const colors = {
    primary: {
        light: '#60A5FA',
        main: '#2563EB',
        dark: '#1E40AF',
        contrastText: '#FFFFFF',
    },
    gray: {
        50: '#F9FAFB',
        100: '#F3F4F6',
        200: '#E5E7EB',
        300: '#D1D5DB',
        400: '#9CA3AF',
        500: '#6B7280',
        600: '#4B5563',
        700: '#374151',
        800: '#1F2937',
        900: '#111827',
    },
    success: '#059669',
    warning: '#D97706',
    error: '#DC2626',
    info: '#0284C7',
    background: {
        default: '#F3F4F6',
        paper: '#FFFFFF',
    }
};

const themeOptions: ThemeOptions = {
    direction: 'rtl',
    palette: {
        primary: colors.primary,
        secondary: {
            light: colors.gray[300],
            main: colors.gray[600],
            dark: colors.gray[800],
            contrastText: '#FFFFFF',
        },
        background: colors.background,
        text: {
            primary: colors.gray[900],
            secondary: colors.gray[600],
        },
        divider: colors.gray[200],
        success: { main: colors.success },
        warning: { main: colors.warning },
        error: { main: colors.error },
        info: { main: colors.info },
    },
    typography: {
        fontFamily: "'Cairo', 'Tajawal', sans-serif",
        h1: { fontWeight: 700, fontFamily: "'Cairo', sans-serif" },
        h2: { fontWeight: 700, fontFamily: "'Cairo', sans-serif" },
        h3: { fontWeight: 700, fontFamily: "'Cairo', sans-serif" },
        h4: { fontWeight: 700, fontFamily: "'Cairo', sans-serif" },
        h5: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        h6: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        body1: { fontFamily: "'Tajawal', sans-serif" },
        body2: { fontFamily: "'Tajawal', sans-serif" },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '10px',
                    padding: '8px 20px',
                    boxShadow: 'none',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                    },
                },
                containedPrimary: {
                    background: `linear-gradient(135deg, ${colors.primary.main} 0%, ${colors.primary.dark} 100%)`,
                }
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '16px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    border: `1px solid ${colors.gray[200]}`,
                    overflow: 'hidden',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
                elevation1: {
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                }
            }
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
                        backgroundColor: colors.gray[50],
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                            backgroundColor: '#FFFFFF',
                        },
                        '&.Mui-focused': {
                            backgroundColor: '#FFFFFF',
                        }
                    },
                },
            },
        },
    },
};

const theme = createTheme(themeOptions);

export default theme;
export { colors };
