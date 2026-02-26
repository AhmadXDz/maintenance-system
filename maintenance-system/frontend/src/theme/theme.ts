import { createTheme } from '@mui/material/styles';
import { arSA } from '@mui/material/locale';

// نظام الألوان الطبي للمستشفى الأهلي - الخليل
const medicalColors = {
  // الأزرق الطبي - Primary (unified with src/theme.ts)
  primary: {
    main: '#0F6FBF',
    light: '#3D8FD4',
    dark: '#0A5491',
    darker: '#073D70',
    lighter: '#DBEAFE',
    contrastText: '#ffffff',
  },
  // الأخضر الطبي - للنجاح
  success: {
    main: '#16A34A',
    light: '#22C55E',
    dark: '#15803D',
    contrastText: '#ffffff',
  },
  // ألوان الحالات
  status: {
    urgent:     '#DC2626',
    pending:    '#D97706',
    inProgress: '#2563EB',
    completed:  '#16A34A',
    cancelled:  '#64748B',
  },
  // ألوان الأقسام الطبية
  departments: {
    emergency:     '#DC2626',
    surgery:       '#8B5CF6',
    cardiology:    '#EF4444',
    pediatrics:    '#F59E0B',
    radiology:     '#06B6D4',
    laboratory:    '#10B981',
    pharmacy:      '#059669',
    physiotherapy: '#3B82F6',
  },
  background: {
    default: '#EEF2F7',
    paper:   '#ffffff',
    subtle:  '#F8FAFC',
    muted:   '#F1F5F9',
  },
  text: {
    primary:   '#0F172A',
    secondary: '#475569',
    disabled:  '#94A3B8',
  },
};

const theme = createTheme(
  {
    direction: 'rtl',
    palette: {
      primary: {
        main:         medicalColors.primary.main,
        light:        medicalColors.primary.light,
        dark:         medicalColors.primary.dark,
        contrastText: medicalColors.primary.contrastText,
      },
      secondary: {
        main:         '#64748B',
        light:        '#94A3B8',
        dark:         '#334155',
        contrastText: '#ffffff',
      },
      error: {
        main:         '#DC2626',
        light:        '#EF4444',
        dark:         '#B91C1C',
        contrastText: '#ffffff',
      },
      warning: {
        main:         '#D97706',
        light:        '#F59E0B',
        dark:         '#B45309',
        contrastText: '#ffffff',
      },
      info: {
        main:         '#2563EB',
        light:        '#3B82F6',
        dark:         '#1D4ED8',
        contrastText: '#ffffff',
      },
      success: {
        main:         medicalColors.success.main,
        light:        medicalColors.success.light,
        dark:         medicalColors.success.dark,
        contrastText: '#ffffff',
      },
      background: {
        default: medicalColors.background.default,
        paper:   medicalColors.background.paper,
      },
      text: {
        primary:   medicalColors.text.primary,
        secondary: medicalColors.text.secondary,
        disabled:  medicalColors.text.disabled,
      },
      divider: '#E2E8F0',
    },
    typography: {
      fontFamily: '"Cairo", "Tajawal", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800, fontSize: '2.25rem', lineHeight: 1.2, letterSpacing: '-0.03em', fontFamily: '"Cairo", sans-serif' },
      h2: { fontWeight: 700, fontSize: '1.875rem', lineHeight: 1.25, letterSpacing: '-0.02em', fontFamily: '"Cairo", sans-serif' },
      h3: { fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.3, letterSpacing: '-0.01em', fontFamily: '"Cairo", sans-serif' },
      h4: { fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.4, fontFamily: '"Cairo", sans-serif' },
      h5: { fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.5, fontFamily: '"Cairo", sans-serif' },
      h6: { fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.5, fontFamily: '"Cairo", sans-serif' },
      subtitle1: { fontWeight: 600, fontFamily: '"Cairo", sans-serif', lineHeight: 1.5 },
      subtitle2: { fontWeight: 600, fontFamily: '"Cairo", sans-serif', lineHeight: 1.5 },
      body1: { fontSize: '0.95rem', lineHeight: 1.7, fontFamily: '"Tajawal", sans-serif' },
      body2: { fontSize: '0.875rem', lineHeight: 1.6, fontFamily: '"Tajawal", sans-serif' },
      button: { fontWeight: 700, textTransform: 'none', letterSpacing: '0.01em', fontFamily: '"Cairo", sans-serif' },
      caption: { fontFamily: '"Tajawal", sans-serif', letterSpacing: '0.01em' },
    },
    spacing: 8,
    shape: {
      borderRadius: 10,
    },
    shadows: [
      'none',
      '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
      '0 4px 6px rgba(15, 23, 42, 0.05), 0 2px 4px rgba(15, 23, 42, 0.04)',
      '0 10px 15px rgba(15, 23, 42, 0.06), 0 4px 6px rgba(15, 23, 42, 0.03)',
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
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: medicalColors.background.default,
            scrollbarWidth: 'thin',
            scrollbarColor: `#CBD5E1 transparent`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '10px',
            padding: '9px 22px',
            fontWeight: 700,
            fontFamily: '"Cairo", sans-serif',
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
            background: 'linear-gradient(135deg, #1a80d4 0%, #0F6FBF 50%, #0A5491 100%)',
            backgroundSize: '200% auto',
            '&:hover': {
              background: 'linear-gradient(135deg, #0F6FBF 0%, #0A5491 50%, #073D70 100%)',
              boxShadow: '0 6px 20px rgba(15, 111, 191, 0.40)',
            },
          },
          outlinedPrimary: {
            borderColor: '#0F6FBF',
            borderWidth: '1.5px',
            color: '#0F6FBF',
            '&:hover': {
              backgroundColor: '#EFF6FF',
              borderColor: '#0A5491',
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
            border: '1px solid #E2E8F0',
            backgroundImage: 'none',
            overflow: 'hidden',
            transition: 'box-shadow 0.2s ease, transform 0.2s ease',
            '&:hover': {
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10), 0 3px 8px rgba(15, 23, 42, 0.06)',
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
            border: '1px solid #E2E8F0',
          },
          elevation2: {
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            border: '1px solid #E2E8F0',
          },
          elevation3: {
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
            border: '1px solid #E2E8F0',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: '10px',
              backgroundColor: '#F8FAFC',
              transition: 'all 0.2s ease',
              '& fieldset': {
                borderColor: '#CBD5E1',
                transition: 'border-color 0.2s ease',
              },
              '&:hover': {
                backgroundColor: '#FFFFFF',
                '& fieldset': { borderColor: '#0F6FBF' },
              },
              '&.Mui-focused': {
                backgroundColor: '#FFFFFF',
                '& fieldset': {
                  borderColor: '#0F6FBF',
                  borderWidth: '1.5px',
                  boxShadow: '0 0 0 3px rgba(15, 111, 191, 0.12)',
                },
              },
            },
            '& .MuiInputLabel-root': {
              fontFamily: '"Cairo", sans-serif',
              fontWeight: 500,
              color: '#64748B',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: '#0F6FBF',
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: { borderRadius: '10px' },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontFamily: '"Tajawal", sans-serif',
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
            fontFamily: '"Cairo", sans-serif',
            backgroundColor: '#F8FAFC',
            color: '#475569',
            fontSize: '0.78rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            borderBottom: '2px solid #E2E8F0',
            padding: '12px 16px',
          },
          body: {
            fontFamily: '"Tajawal", sans-serif',
            borderBottom: '1px solid #F1F5F9',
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
              backgroundColor: '#F8FAFC',
            },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: '8px',
            transition: 'all 0.18s ease',
            '&.Mui-selected': {
              backgroundColor: '#EFF6FF',
              color: '#0A5491',
              '&:hover': { backgroundColor: '#DBEAFE' },
            },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: '1px solid #E2E8F0',
            boxShadow: 'none',
            backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 60%, #F0F4F8 100%)',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: { borderColor: '#E2E8F0' },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            fontFamily: '"Cairo", sans-serif',
            fontWeight: 700,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: '#1E293B',
            fontFamily: '"Tajawal", sans-serif',
            fontSize: '0.8rem',
            borderRadius: '8px',
            padding: '6px 12px',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
          },
          arrow: {
            color: '#1E293B',
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: { borderRadius: '12px' },
        },
      },
      MuiBadge: {
        styleOverrides: {
          badge: {
            fontFamily: '"Cairo", sans-serif',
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
          standardSuccess: {
            borderColor: '#86EFAC',
            backgroundColor: '#DCFCE7',
          },
          standardError: {
            borderColor: '#FCA5A5',
            backgroundColor: '#FEE2E2',
          },
          standardWarning: {
            borderColor: '#FCD34D',
            backgroundColor: '#FEF3C7',
          },
          standardInfo: {
            borderColor: '#93C5FD',
            backgroundColor: '#DBEAFE',
          },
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
            fontFamily: '"Cairo", sans-serif',
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '0.9rem',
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
    },
  },
  arSA
);

export default theme;
export { medicalColors };
