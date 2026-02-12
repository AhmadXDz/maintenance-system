import { createTheme } from '@mui/material/styles';
import { arSA } from '@mui/material/locale';

// نظام الألوان الطبي للمستشفى الأهلي - الخليل
const medicalColors = {
  // الأخضر الطبي - Primary
  medicalGreen: {
    main: '#059669',
    light: '#10b981',
    dark: '#047857',
    lighter: '#d1fae5',
    contrastText: '#ffffff',
  },
  // الأزرق الطبي - Secondary
  medicalBlue: {
    main: '#0284c7',
    light: '#0ea5e9',
    dark: '#0369a1',
    lighter: '#e0f2fe',
    contrastText: '#ffffff',
  },
  // ألوان الحالات
  status: {
    urgent: '#dc2626', // أحمر - عاجل
    pending: '#f59e0b', // أصفر/برتقالي - قيد الانتظار
    inProgress: '#3b82f6', // أزرق - قيد التنفيذ
    completed: '#059669', // أخضر - مكتمل
    cancelled: '#6b7280', // رمادي - ملغي
  },
  // ألوان الأقسام الطبية
  departments: {
    emergency: '#dc2626',
    surgery: '#8b5cf6',
    cardiology: '#ef4444',
    pediatrics: '#f59e0b',
    radiology: '#06b6d4',
    laboratory: '#10b981',
    pharmacy: '#059669',
    physiotherapy: '#3b82f6',
  },
  // ألوان إضافية
  background: {
    default: '#f9fafb',
    paper: '#ffffff',
    light: '#f3f4f6',
  },
  text: {
    primary: '#1f2937',
    secondary: '#6b7280',
    disabled: '#9ca3af',
  },
};

// إنشاء Theme موحد
const theme = createTheme(
  {
    direction: 'rtl',
    palette: {
      primary: {
        main: medicalColors.medicalGreen.main,
        light: medicalColors.medicalGreen.light,
        dark: medicalColors.medicalGreen.dark,
        contrastText: medicalColors.medicalGreen.contrastText,
      },
      secondary: {
        main: medicalColors.medicalBlue.main,
        light: medicalColors.medicalBlue.light,
        dark: medicalColors.medicalBlue.dark,
        contrastText: medicalColors.medicalBlue.contrastText,
      },
      error: {
        main: '#dc2626',
        light: '#ef4444',
        dark: '#b91c1c',
        contrastText: '#ffffff',
      },
      warning: {
        main: '#f59e0b',
        light: '#fbbf24',
        dark: '#d97706',
        contrastText: '#ffffff',
      },
      info: {
        main: medicalColors.medicalBlue.main,
        light: medicalColors.medicalBlue.light,
        dark: medicalColors.medicalBlue.dark,
        contrastText: '#ffffff',
      },
      success: {
        main: medicalColors.medicalGreen.main,
        light: medicalColors.medicalGreen.light,
        dark: medicalColors.medicalGreen.dark,
        contrastText: '#ffffff',
      },
      background: {
        default: medicalColors.background.default,
        paper: medicalColors.background.paper,
      },
      text: {
        primary: medicalColors.text.primary,
        secondary: medicalColors.text.secondary,
        disabled: medicalColors.text.disabled,
      },
    },
    typography: {
      fontFamily: '"Cairo", "Tajawal", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontWeight: 700,
        fontSize: '2.5rem',
        lineHeight: 1.2,
      },
      h2: {
        fontWeight: 700,
        fontSize: '2rem',
        lineHeight: 1.3,
      },
      h3: {
        fontWeight: 600,
        fontSize: '1.75rem',
        lineHeight: 1.4,
      },
      h4: {
        fontWeight: 600,
        fontSize: '1.5rem',
        lineHeight: 1.4,
      },
      h5: {
        fontWeight: 600,
        fontSize: '1.25rem',
        lineHeight: 1.5,
      },
      h6: {
        fontWeight: 600,
        fontSize: '1rem',
        lineHeight: 1.5,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.6,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.6,
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
    },
    spacing: 8,
    shape: {
      borderRadius: 12,
    },
    shadows: [
      'none',
      '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      '0 2px 4px rgba(0,0,0,0.1)',
      '0 4px 8px rgba(0,0,0,0.12)',
      '0 8px 16px rgba(0,0,0,0.14)',
      '0 12px 24px rgba(0,0,0,0.16)',
      '0 16px 32px rgba(0,0,0,0.18)',
      '0 20px 40px rgba(0,0,0,0.20)',
      '0 24px 48px rgba(0,0,0,0.22)',
      '0 2px 10px rgba(0,0,0,0.08)',
      '0 4px 12px rgba(0,0,0,0.10)',
      '0 6px 16px rgba(0,0,0,0.12)',
      '0 8px 20px rgba(0,0,0,0.14)',
      '0 10px 24px rgba(0,0,0,0.16)',
      '0 12px 28px rgba(0,0,0,0.18)',
      '0 14px 32px rgba(0,0,0,0.20)',
      '0 16px 36px rgba(0,0,0,0.22)',
      '0 18px 40px rgba(0,0,0,0.24)',
      '0 20px 44px rgba(0,0,0,0.26)',
      '0 22px 48px rgba(0,0,0,0.28)',
      '0 24px 52px rgba(0,0,0,0.30)',
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '10px 24px',
            fontWeight: 600,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s ease',
          },
          contained: {
            '&:hover': {
              boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
          elevation1: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          },
          elevation2: {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              '&:hover fieldset': {
                borderColor: medicalColors.medicalGreen.light,
              },
              '&.Mui-focused fieldset': {
                borderColor: medicalColors.medicalGreen.main,
              },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            backgroundColor: medicalColors.background.light,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          },
        },
      },
    },
  },
  arSA
);

export default theme;
export { medicalColors };
