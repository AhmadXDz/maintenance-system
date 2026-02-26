import { createTheme, type ThemeOptions } from "@mui/material/styles";

const colors = {
    primary: {
        light: '#3D8FD4',
        main: '#0F6FBF',
        dark: '#0A5491',
        darker: '#073D70',
        contrastText: '#FFFFFF',
    },
    accent: {
        main: '#0D7DEA',
        light: '#4DA3F2',
        dark: '#0A60C2',
    },
    success: {
        light: '#BBF7D0',
        main: '#16A34A',
        dark: '#15803D',
        contrastText: '#FFFFFF',
    },
    warning: {
        light: '#FDE68A',
        main: '#D97706',
        dark: '#B45309',
        contrastText: '#FFFFFF',
    },
    error: {
        light: '#FECACA',
        main: '#DC2626',
        dark: '#B91C1C',
        contrastText: '#FFFFFF',
    },
    info: {
        light: '#BFDBFE',
        main: '#2563EB',
        dark: '#1D4ED8',
        contrastText: '#FFFFFF',
    },
    // Neutral grays — slate-based for medical feel
    gray: {
        50:  '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },
    background: {
        default: '#EEF2F7',
        paper:   '#FFFFFF',
        glass:   'rgba(255, 255, 255, 0.88)',
    },
    // Status colors used for priority / status badges
    status: {
        new:        { bg: '#DBEAFE', text: '#1D4ED8', border: '#93C5FD' },
        inProgress: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
        completed:  { bg: '#DCFCE7', text: '#15803D', border: '#86EFAC' },
        cancelled:  { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' },
        urgent:     { bg: '#FEE2E2', text: '#B91C1C', border: '#FCA5A5' },
        critical:   { bg: '#FFF1F2', text: '#9F1239', border: '#FDA4AF' },
    },
    gradients: {
        primary:       'linear-gradient(135deg, #0F6FBF 0%, #0A5491 100%)',
        primaryVivid:  'linear-gradient(135deg, #1a80d4 0%, #0F6FBF 50%, #0A5491 100%)',
        primarySubtle: 'linear-gradient(135deg, #3D8FD4 0%, #0F6FBF 100%)',
        accent:        'linear-gradient(135deg, #0D7DEA 0%, #0F6FBF 100%)',
        success:       'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
        warm:          'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        cool:          'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)',
        danger:        'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
        purple:        'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)',
        sidebar:       'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 60%, #F0F4F8 100%)',
        header:        'linear-gradient(90deg, #FFFFFF 0%, #FAFCFF 100%)',
    }
};

const themeOptions: ThemeOptions = {
    direction: 'rtl',
    palette: {
        primary: {
            light:         colors.primary.light,
            main:          colors.primary.main,
            dark:          colors.primary.dark,
            contrastText:  colors.primary.contrastText,
        },
        secondary: {
            light:         colors.gray[300],
            main:          colors.gray[500],
            dark:          colors.gray[700],
            contrastText:  '#FFFFFF',
        },
        background: colors.background,
        text: {
            primary:   colors.gray[900],
            secondary: colors.gray[600],
            disabled:  colors.gray[400],
        },
        divider:  colors.gray[200],
        success:  colors.success,
        warning:  colors.warning,
        error:    colors.error,
        info:     colors.info,
    },
    typography: {
        fontFamily: "'Cairo', 'Tajawal', sans-serif",
        h1: { fontWeight: 800, fontFamily: "'Cairo', sans-serif", letterSpacing: '-0.03em' },
        h2: { fontWeight: 700, fontFamily: "'Cairo', sans-serif", letterSpacing: '-0.02em' },
        h3: { fontWeight: 700, fontFamily: "'Cairo', sans-serif", letterSpacing: '-0.01em' },
        h4: { fontWeight: 700, fontFamily: "'Cairo', sans-serif", letterSpacing: '-0.01em' },
        h5: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        h6: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        subtitle1: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        subtitle2: { fontWeight: 600, fontFamily: "'Cairo', sans-serif" },
        body1: { fontFamily: "'Tajawal', sans-serif", lineHeight: 1.7 },
        body2: { fontFamily: "'Tajawal', sans-serif", lineHeight: 1.6 },
        caption: { fontFamily: "'Tajawal', sans-serif", letterSpacing: '0.01em' },
        button: { fontFamily: "'Cairo', sans-serif", fontWeight: 700, textTransform: 'none' },
    },
    shape: {
        borderRadius: 10,
    },
    shadows: [
        'none',
        '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
        '0 4px 6px rgba(15, 23, 42, 0.05), 0 2px 4px rgba(15, 23, 42, 0.04)',
        '0 10px 15px rgba(15, 23, 42, 0.05), 0 4px 6px rgba(15, 23, 42, 0.03)',
        '0 20px 25px rgba(15, 23, 42, 0.07), 0 8px 10px rgba(15, 23, 42, 0.04)',
        '0 25px 50px rgba(15, 23, 42, 0.12)',
        '0 30px 60px rgba(15, 23, 42, 0.14)',
        '0 35px 70px rgba(15, 23, 42, 0.16)',
        '0 40px 80px rgba(15, 23, 42, 0.18)',
        '0 45px 90px rgba(15, 23, 42, 0.20)',
        '0 50px 100px rgba(15, 23, 42, 0.22)',
        '0 55px 110px rgba(15, 23, 42, 0.24)',
        '0 60px 120px rgba(15, 23, 42, 0.26)',
        '0 65px 130px rgba(15, 23, 42, 0.28)',
        '0 70px 140px rgba(15, 23, 42, 0.30)',
        '0 75px 150px rgba(15, 23, 42, 0.32)',
        '0 80px 160px rgba(15, 23, 42, 0.34)',
        '0 85px 170px rgba(15, 23, 42, 0.36)',
        '0 90px 180px rgba(15, 23, 42, 0.38)',
        '0 95px 190px rgba(15, 23, 42, 0.40)',
        '0 100px 200px rgba(15, 23, 42, 0.42)',
        '0 105px 210px rgba(15, 23, 42, 0.44)',
        '0 110px 220px rgba(15, 23, 42, 0.46)',
        '0 115px 230px rgba(15, 23, 42, 0.48)',
        '0 120px 240px rgba(15, 23, 42, 0.50)',
    ] as ThemeOptions['shadows'],
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: '#EEF2F7',
                    scrollbarWidth: 'thin',
                    scrollbarColor: `${colors.primary.light} transparent`,
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 700,
                    fontFamily: "'Cairo', sans-serif",
                    borderRadius: '10px',
                    padding: '9px 22px',
                    boxShadow: 'none',
                    transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    '&:hover': {
                        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.15)',
                        transform: 'translateY(-1px)',
                    },
                    '&:active': {
                        transform: 'translateY(0)',
                        boxShadow: 'none',
                    },
                },
                containedPrimary: {
                    background: `linear-gradient(135deg, ${colors.primary.light} 0%, ${colors.primary.main} 50%, ${colors.primary.dark} 100%)`,
                    backgroundSize: '200% auto',
                    '&:hover': {
                        background: `linear-gradient(135deg, ${colors.primary.main} 0%, ${colors.primary.dark} 50%, ${colors.primary.darker} 100%)`,
                        boxShadow: '0 6px 20px rgba(15, 111, 191, 0.40)',
                    },
                },
                outlinedPrimary: {
                    borderColor: colors.primary.main,
                    borderWidth: '1.5px',
                    color: colors.primary.main,
                    '&:hover': {
                        backgroundColor: '#EFF6FF',
                        borderColor: colors.primary.dark,
                        borderWidth: '1.5px',
                    },
                },
                sizeLarge: {
                    padding: '11px 28px',
                    fontSize: '0.975rem',
                    borderRadius: '12px',
                },
                sizeSmall: {
                    padding: '5px 14px',
                    fontSize: '0.8rem',
                    borderRadius: '8px',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '14px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
                    border: `1px solid ${colors.gray[200]}`,
                    backgroundImage: 'none',
                    overflow: 'hidden',
                    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
                    '&:hover': {
                        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
                elevation1: {
                    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.06)',
                    border: `1px solid ${colors.gray[200]}`,
                },
                elevation2: {
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    border: `1px solid ${colors.gray[200]}`,
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
                        backgroundColor: colors.gray[50],
                        transition: 'all 0.18s ease-in-out',
                        '& fieldset': {
                            borderColor: colors.gray[300],
                        },
                        '&:hover': {
                            backgroundColor: '#FFFFFF',
                            '& fieldset': { borderColor: colors.primary.main },
                        },
                        '&.Mui-focused': {
                            backgroundColor: '#FFFFFF',
                            '& fieldset': {
                                borderColor: colors.primary.main,
                                borderWidth: '1.5px',
                                boxShadow: '0 0 0 3px rgba(15, 111, 191, 0.12)',
                            },
                        },
                    },
                    '& .MuiInputLabel-root': {
                        fontFamily: "'Cairo', sans-serif",
                        fontWeight: 500,
                        color: colors.gray[500],
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                        color: colors.primary.main,
                    },
                },
            },
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    borderRadius: '10px',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontFamily: "'Tajawal', sans-serif",
                    fontWeight: 600,
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    fontFamily: "'Cairo', sans-serif",
                    backgroundColor: colors.gray[50],
                    color: colors.gray[600],
                    fontSize: '0.78rem',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    borderBottom: `2px solid ${colors.gray[200]}`,
                    padding: '12px 16px',
                },
                body: {
                    fontFamily: "'Tajawal', sans-serif",
                    borderBottom: `1px solid ${colors.gray[100]}`,
                    padding: '14px 16px',
                    verticalAlign: 'middle',
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    transition: 'background-color 0.15s ease',
                    '&:hover': {
                        backgroundColor: colors.gray[50],
                    },
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    transition: 'all 0.18s ease',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: `1px solid ${colors.gray[200]}`,
                    boxShadow: 'none',
                    backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 60%, #F0F4F8 100%)',
                },
            },
        },
        MuiDivider: {
            styleOverrides: {
                root: {
                    borderColor: colors.gray[200],
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    fontFamily: "'Cairo', sans-serif",
                    fontWeight: 700,
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: colors.gray[800],
                    fontFamily: "'Tajawal', sans-serif",
                    fontSize: '0.8rem',
                    borderRadius: '8px',
                    padding: '6px 12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
                },
                arrow: {
                    color: colors.gray[800],
                },
            },
        },
        MuiSnackbarContent: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                },
            },
        },
        MuiBadge: {
            styleOverrides: {
                badge: {
                    fontFamily: "'Cairo', sans-serif",
                    fontWeight: 700,
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                    border: '1px solid transparent',
                },
                standardSuccess: { borderColor: '#86EFAC', backgroundColor: '#DCFCE7' },
                standardError:   { borderColor: '#FCA5A5', backgroundColor: '#FEE2E2' },
                standardWarning: { borderColor: '#FCD34D', backgroundColor: '#FEF3C7' },
                standardInfo:    { borderColor: '#93C5FD', backgroundColor: '#DBEAFE' },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(15, 23, 42, 0.18)',
                },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    fontFamily: "'Cairo', sans-serif",
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '0.9rem',
                },
            },
        },
    },
};

const theme = createTheme(themeOptions);

export default theme;
export { colors };
