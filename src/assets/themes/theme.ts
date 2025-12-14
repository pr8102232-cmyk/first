import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#1e4a5f', // Dark teal from the website
      light: '#5b8fa3',
      dark: '#0f2633',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#4fb3a9', // Teal/turquoise from website
      light: '#7dd3d8',
      dark: '#357a7a',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafb',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
    info: {
      main: '#4fb3a9',
      light: '#7dd3d8',
      dark: '#357a7a',
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      'Rotunda Regular',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 700,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 600,
      fontSize: '1.75rem',
      lineHeight: 1.3,
    },
    h4: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 500,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    h6: {
      fontFamily: 'Rotunda Regular, sans-serif',
      fontWeight: 500,
      fontSize: '1.1rem',
      lineHeight: 1.4,
    },
    body1: {
      fontFamily: 'Inter, sans-serif',
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontFamily: 'Inter, sans-serif',
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          border: '1px solid #f0f0f0',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
          fontWeight: 500,
          fontSize: '0.875rem', // 14px - smaller default font size
          padding: '8px 16px', // Reduced padding from 10px 24px
          minHeight: '36px', // Reduced from default 36.5px
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
            padding: '6px 12px',
            minHeight: '32px',
          },
        },
        sizeSmall: {
          fontSize: '0.75rem', // 12px
          padding: '4px 12px',
          minHeight: '28px',
        },
        sizeMedium: {
          fontSize: '0.875rem', // 14px
          padding: '8px 16px',
          minHeight: '36px',
        },
        sizeLarge: {
          fontSize: '0.9375rem', // 15px (reduced from typical 16px)
          padding: '10px 20px',
          minHeight: '40px',
        },
        contained: {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          '&:hover': {
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.25)',
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(20px)',
          backgroundColor: 'rgba(248, 250, 252, 0.95)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem', // 14px - smaller default font size
          padding: '8px 12px', // Reduced padding from default 16px
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
            padding: '6px 8px', // Even smaller padding on mobile
          },
        },
        head: {
          fontSize: '0.875rem', // 14px for headers
          fontWeight: 600,
          padding: '10px 12px', // Slightly more padding for headers
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
            padding: '8px 10px',
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem', // 14px - smaller default
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem', // 14px - smaller default
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
          },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem', // 14px - smaller default
          '@media (max-width: 600px)': {
            fontSize: '0.75rem', // 12px on mobile
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontSize: '0.75rem', // 12px - smaller default
          height: '24px',
          '@media (max-width: 600px)': {
            fontSize: '0.7rem', // 11px on mobile
            height: '22px',
          },
        },
      },
    },
  },
});

export default theme;
